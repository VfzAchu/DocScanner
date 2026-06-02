# AI Document Search Assistant (RAG Chatbot)

This is a full-stack AI-powered application that allows you to upload PDFs and chat with them. 

## Architecture
- **Frontend**: React (Vite) + Tailwind CSS (TypeScript)
- **Backend**: FastAPI (Python)
- **AI/RAG**: LangChain + OpenAI + ChromaDB

## Prerequisites
1. Python 3.9+
2. Node.js 18+
3. An OpenAI API Key

## Configuration
1. Open `backend/.env`
2. Add your actual OpenAI API key:
   `OPENAI_API_KEY="sk-..."`

## How to Run the Project

Follow these terminal commands to start both the backend and frontend servers.

### 1. Starting the Backend (FastAPI)
Open a terminal, navigate to the `backend` folder, install the required dependencies, and start the server:
```bash
cd backend
# Activate the virtual environment (Windows)
.\venv\Scripts\activate
# Install all required Python packages
pip install -r requirements.txt
# Start the backend server
uvicorn app.main:app --reload
```
*The backend will run on http://localhost:8000*

### 2. Starting the Frontend (React)
Open a **new** terminal, navigate to the `frontend` folder, install the necessary packages, and start the development server:
```bash
cd frontend
# Install Node.js dependencies
npm install
# Start the frontend server
npm run dev
```
*The frontend will run on http://localhost:5173 (or another available port)*
