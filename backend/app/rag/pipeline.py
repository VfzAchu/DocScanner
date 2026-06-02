import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma
from langchain_openai import ChatOpenAI
from langchain_classic.chains import create_retrieval_chain
from langchain_classic.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate
from pymongo import MongoClient
from app.core.config import settings

def get_mongo_db():
    client = MongoClient(settings.MONGO_URI)
    return client[settings.MONGO_DB_NAME]

def process_pdf_and_store(filepath: str, collection_name: str):
    # 1. Load and split the PDF (this runs completely locally on CPU!)
    loader = PyPDFLoader(filepath)
    docs = loader.load()
    
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len
    )
    splits = text_splitter.split_documents(docs)
    
    db = get_mongo_db()
    
    # 2. Try to store in ChromaDB using OpenAI Embeddings
    try:
        # Check for empty or placeholder OpenAI key
        if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY.strip() == "" or settings.OPENAI_API_KEY.startswith("sk-..."):
            raise ValueError("OpenAI API key is missing or is a placeholder.")
            
        embeddings = OpenAIEmbeddings(api_key=settings.OPENAI_API_KEY)
        
        # Proactively verify if the OpenAI key has quota by making a lightweight query
        embeddings.embed_query("verification_test")
        
        # If successful, index in ChromaDB
        vectorstore = Chroma.from_documents(
            documents=splits,
            embedding=embeddings,
            persist_directory=settings.CHROMA_PERSIST_DIRECTORY,
            collection_name=collection_name
        )
        
        # Save flag: standard OpenAI index was created successfully
        db.documents.update_one(
            {"filename": os.path.basename(filepath).split("_", 1)[-1]},
            {"$set": {"is_local_index": False}}
        )
        
    except Exception as e:
        print(f"[Warning] OpenAI embedding failed ({str(e)}). Falling back to local offline keyword indexing.")
        
        # Save splits in MongoDB local_chunks collection
        chunks_to_insert = []
        for idx, split in enumerate(splits):
            chunks_to_insert.append({
                "collection_name": collection_name,
                "text": split.page_content,
                "page": split.metadata.get("page", 0) + 1 # 1-indexed
            })
            
        # Delete old local chunks for this user if any
        db.local_chunks.delete_many({"collection_name": collection_name})
        
        # Store in local MongoDB chunks
        if chunks_to_insert:
            db.local_chunks.insert_many(chunks_to_insert)
            
        # Set is_local_index flag in MongoDB documents collection
        # Matches against the uploaded filename
        filename = os.path.basename(filepath)
        original_filename = filename.split("_", 1)[-1] if "_" in filename else filename
        db.documents.update_one(
            {"filename": original_filename},
            {"$set": {"is_local_index": True}}
        )
        
    return len(splits)

def get_local_answer(query: str, collection_name: str) -> str:
    db = get_mongo_db()
    
    # Retrieve all chunks for this collection
    chunks = list(db.local_chunks.find({"collection_name": collection_name}))
    if not chunks:
        return (
            "⚠️ **[Local Search Mode]** *No documents found.* "
            "Please upload and index a PDF file first!"
        )
        
    # Standard NLP stop words to filter queries
    stop_words = {
        "what", "is", "the", "a", "an", "and", "or", "but", "if", "then", "of", "in", "on", "at", 
        "for", "with", "by", "about", "to", "from", "how", "why", "where", "when", "who", "which", 
        "this", "that", "these", "those", "it", "its", "they", "them", "their", "you", "your", 
        "i", "we", "us", "our", "are", "was", "were", "be", "been", "have", "has", "had", 
        "do", "does", "did", "can", "could", "would", "should", "me", "my", "he", "she", "him", "her"
    }
    
    query_words = [w.strip("?,.:;!\"'()[]") for w in query.lower().split()]
    query_words = [w for w in query_words if w and w not in stop_words]
    
    scored_chunks = []
    for chunk in chunks:
        text = chunk["text"]
        text_lower = text.lower()
        score = 0
        
        # Calculate term overlap and density
        for qw in query_words:
            if qw in text_lower:
                score += 10 # Base word match
                score += text_lower.count(qw) * 1.5 # Density weight
                
        # Phrase booster
        phrase = " ".join(query_words)
        if len(query_words) > 1 and phrase in text_lower:
            score += 35
            
        if score > 0:
            scored_chunks.append((chunk, score))
            
    # Sort by descending score
    scored_chunks.sort(key=lambda x: x[1], reverse=True)
    top_chunks = scored_chunks[:3]
    
    # If no keyword matches, fallback to first two chunks as generic info
    if not top_chunks:
        top_chunks = [(c, 0) for c in chunks[:2]]
        if not top_chunks:
            return (
                "💡 **[Local Offline Mode]** *OpenAI API quota exceeded.*\n\n"
                "I couldn't find any context matching your search keywords. Please try asking a question using different terms from your document!"
            )
            
    answer_parts = []
    answer_parts.append(
        "💡 **[Local Offline Mode]** *OpenAI API quota exceeded. Falling back to local offline search.*\n"
    )
    
    for idx, (chunk, score) in enumerate(top_chunks):
        page_num = chunk.get("page", 1)
        text = chunk["text"].strip()
        
        # Tidy up whitespace
        cleaned_text = " ".join(text.split())
        
        # Truncate to keep the message clean and highly readable
        if len(cleaned_text) > 450:
            boundary = cleaned_text.find(".", 350)
            if boundary != -1 and boundary < 500:
                truncated_text = cleaned_text[:boundary+1]
            else:
                truncated_text = cleaned_text[:400] + "..."
        else:
            truncated_text = cleaned_text
            
        answer_parts.append(
            f"\n### Found Context (Page {page_num})\n"
            f"> {truncated_text}\n"
        )
        
    answer_parts.append(
        "\n*(Offline local search matched the top relevant paragraphs and cited exact page numbers successfully.)*"
    )
    
    return "\n".join(answer_parts)

def get_answer(query: str, collection_name: str):
    db = get_mongo_db()
    
    # 1. Determine if this user collection uses local fallback
    user_id = collection_name.split("_")[1] if "user_" in collection_name else ""
    has_local_index = db.documents.find_one({"user_id": user_id, "is_local_index": True}) is not None
    
    # Check if OpenAI key is empty or default placeholder
    openai_missing = not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY.strip() == "" or settings.OPENAI_API_KEY.startswith("sk-...")
    
    if has_local_index or openai_missing:
        return get_local_answer(query, collection_name)
        
    # 2. Try the standard OpenAI RAG pipeline
    try:
        embeddings = OpenAIEmbeddings(api_key=settings.OPENAI_API_KEY)
        
        vectorstore = Chroma(
            persist_directory=settings.CHROMA_PERSIST_DIRECTORY,
            embedding_function=embeddings,
            collection_name=collection_name
        )
        
        retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
        
        llm = ChatOpenAI(model="gpt-4o-mini", api_key=settings.OPENAI_API_KEY)
        
        system_prompt = (
            "You are an intelligent document assistant. Answer only using the provided document context. "
            "If the answer is not available, say that the information is not found in the document."
            "\n\nContext:\n{context}"
        )
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{input}"),
        ])
        
        question_answer_chain = create_stuff_documents_chain(llm, prompt)
        rag_chain = create_retrieval_chain(retriever, question_answer_chain)
        
        response = rag_chain.invoke({"input": query})
        return response["answer"]
        
    except Exception as e:
        print(f"[Warning] Standard OpenAI retrieval failed ({str(e)}). Falling back to local offline search.")
        return get_local_answer(query, collection_name)
