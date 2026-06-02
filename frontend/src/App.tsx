import { useState, useRef, useEffect } from "react";
import api from "./services/api";
import { motion, AnimatePresence } from "framer-motion";
// import ThreeCanvas from "./components/ThreeCanvas";

/* ═══════════════════════════════════════════════════════
   GLOBAL STYLES
═══════════════════════════════════════════════════════ */
const GS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@300;400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; overflow: hidden; background: #04050e; }
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-thumb { background: rgba(56,189,248,.25); border-radius: 3px; }
    ::selection { background: rgba(56,189,248,.2); }

    @keyframes fadeUp   { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
    @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
    @keyframes blobMorph1 {
      0%,100% { border-radius: 62% 38% 46% 54% / 60% 44% 56% 40%; }
      25%     { border-radius: 40% 60% 54% 46% / 48% 62% 38% 52%; }
      50%     { border-radius: 54% 46% 38% 62% / 40% 56% 44% 60%; }
      75%     { border-radius: 46% 54% 62% 38% / 56% 40% 60% 44%; }
    }
    @keyframes blobMorph2 {
      0%,100% { border-radius: 38% 62% 54% 46% / 44% 56% 44% 56%; }
      33%     { border-radius: 60% 40% 46% 54% / 56% 44% 60% 40%; }
      66%     { border-radius: 46% 54% 60% 40% / 40% 60% 44% 56%; }
    }
    @keyframes blobMorph3 {
      0%,100% { border-radius: 54% 46% 38% 62% / 52% 48% 52% 48%; }
      50%     { border-radius: 38% 62% 62% 38% / 48% 52% 48% 52%; }
    }
    @keyframes blobMorph4 {
      0%,100% { border-radius: 44% 56% 62% 38% / 58% 42% 58% 42%; }
      40%     { border-radius: 62% 38% 44% 56% / 42% 58% 42% 58%; }
      80%     { border-radius: 50% 50% 38% 62% / 50% 50% 62% 38%; }
    }
    @keyframes blobDrift1 {
      0%,100% { transform: translate(0px, 0px) scale(1); }
      50%     { transform: translate(18px, -22px) scale(1.03); }
    }
    @keyframes blobDrift2 {
      0%,100% { transform: translate(0px, 0px) scale(1); }
      50%     { transform: translate(-14px, 18px) scale(0.97); }
    }
    @keyframes blobDrift3 {
      0%,100% { transform: translate(0px, 0px) scale(1); }
      50%     { transform: translate(20px, 14px) scale(1.02); }
    }
    @keyframes blobDrift4 {
      0%,100% { transform: translate(0px, 0px) scale(1); }
      50%     { transform: translate(-18px, -16px) scale(0.98); }
    }
    @keyframes dot { 0%,100%{opacity:.15;transform:scale(.6)} 50%{opacity:1;transform:scale(1)} }
    @keyframes scan {
      0%   { transform:translateY(-100%); opacity:0; }
      8%   { opacity:.6; }
      92%  { opacity:.6; }
      100% { transform:translateY(200vh); opacity:0; }
    }
    @keyframes gradShift {
      0%,100% { background-position:0% 50%; }
      50%     { background-position:100% 50%; }
    }
    @keyframes pillFade {
      0%,100% { opacity:.55; }
      50%     { opacity:1; }
    }

    .fu  { animation: fadeUp .75s cubic-bezier(.22,1,.36,1) both; }
    .fi  { animation: fadeIn .5s ease both; }
    .d1  { animation: dot 1.5s 0s   ease-in-out infinite; }
    .d2  { animation: dot 1.5s .22s ease-in-out infinite; }
    .d3  { animation: dot 1.5s .44s ease-in-out infinite; }

    textarea { scrollbar-width:none; }
    textarea::-webkit-scrollbar { display:none; }
    button, input, textarea { font-family:'Outfit',sans-serif; }
  `}</style>
);

/* ═══════════════════════════════════════════════════════
   THEME
═══════════════════════════════════════════════════════ */
const T = {
  bg:    '#0a0a0a',
  panel: '#111111',
  card:  '#161616',
  el:    '#1e1e1e',
  b:     'rgba(255,255,255,.05)',
  bm:    'rgba(255,255,255,.09)',
  tx:    '#f3f4f6',
  mu:    '#8e9aa8',
  du:    '#4a5568',
  acc:   '#8b5cf6', // Glowing electric violet
  accH:  '#a78bfa',
  accG:  'rgba(139,92,246,.1)',
  accB:  'rgba(139,92,246,.28)',
  grn:   '#22d3a0',
  grnG:  'rgba(34,211,160,.1)',
  warn:  '#eab308', // Warm gold badge accent
  userB: 'rgba(217,70,239,.12)', // Neon pink user bubbles
  userT: '#f472b6',
};

/* ═══════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════ */
const Logo = () => (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
    <rect width="36" height="36" rx="10" fill="url(#lg)"/>
    <defs>
      <linearGradient id="lg" x1="0" y1="0" x2="36" y2="36">
        <stop stopColor="#a855f7"/><stop offset="1" stopColor="#d946ef"/>
      </linearGradient>
    </defs>
    <circle cx="18" cy="18" r="6" stroke="white" strokeWidth="1.5" fill="none"/>
    <circle cx="18" cy="18" r="2.2" fill="white"/>
    <line x1="18" y1="5"  x2="18" y2="10" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
    <line x1="18" y1="26" x2="18" y2="31" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
    <line x1="5"  y1="18" x2="10" y2="18" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
    <line x1="26" y1="18" x2="31" y2="18" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
    <line x1="9"  y1="9"  x2="12.5" y2="12.5" stroke="rgba(255,255,255,.55)" strokeWidth="1.2" strokeLinecap="round"/>
    <line x1="23.5" y1="23.5" x2="27" y2="27" stroke="rgba(255,255,255,.55)" strokeWidth="1.2" strokeLinecap="round"/>
    <line x1="27" y1="9" x2="23.5" y2="12.5" stroke="rgba(255,255,255,.55)" strokeWidth="1.2" strokeLinecap="round"/>
    <line x1="12.5" y1="23.5" x2="9" y2="27" stroke="rgba(255,255,255,.55)" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
);

const ISend  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>;
const IUp    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
const IFile  = ({c='#4d7eff'}) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill={c+'18'} stroke={c} strokeWidth="1.5" strokeLinejoin="round"/><polyline points="14 2 14 8 20 8" stroke={c} strokeWidth="1.5" strokeLinejoin="round"/><line x1="8" y1="13" x2="16" y2="13" stroke={c} strokeWidth="1.2" strokeLinecap="round" opacity=".5"/><line x1="8" y1="17" x2="13" y2="17" stroke={c} strokeWidth="1.2" strokeLinecap="round" opacity=".5"/></svg>;
const IDel   = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2"/></svg>;
const IAI    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 2l1.4 6.1L20 10l-6.6 1.9L12 18l-1.4-6.1L4 10l6.6-1.9z" stroke="#6b95ff" strokeWidth="1.5" strokeLinejoin="round" fill="rgba(77,126,255,.2)"/><path d="M19 18l.9 2 .9-2 2-.9-2-.9-.9-2-.9 2-2 .9z" stroke="#6b95ff" strokeWidth="1.2" strokeLinejoin="round"/></svg>;
const ISrc   = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
const IChevL = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>;
const IChevR = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>;
const IClear = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>;
const IArrow = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>;

/* ═══════════════════════════════════════════════════════
   MARKDOWN
═══════════════════════════════════════════════════════ */
function MD({ text }) {
  return (
    <div style={{ lineHeight:1.75, fontSize:14, fontFamily:"'Outfit',sans-serif" }}>
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <div key={i} style={{ fontWeight:600, fontSize:13, color:T.acc, margin:'11px 0 4px', letterSpacing:.2 }}>{inl(line.slice(4))}</div>;
        if (line.startsWith('## '))  return <div key={i} style={{ fontWeight:700, fontSize:15, color:T.tx,  margin:'14px 0 5px'  }}>{inl(line.slice(3))}</div>;
        if (line.startsWith('- ') || line.startsWith('• ')) return <div key={i} style={{ display:'flex', gap:8, margin:'2px 0', color:T.tx }}><span style={{ color:T.acc, flexShrink:0 }}>›</span><span>{inl(line.slice(2))}</span></div>;
        if (/^\d+\. /.test(line)) { const m = line.match(/^(\d+)\. /); return <div key={i} style={{ display:'flex', gap:8, margin:'2px 0', color:T.tx }}><span style={{ color:T.mu, flexShrink:0, fontFamily:"'JetBrains Mono',monospace", fontSize:12 }}>{m?.[1]}.</span><span>{inl(line.replace(/^\d+\. /,''))}</span></div>; }
        if (line === '') return <div key={i} style={{ height:5 }}/>;
        return <div key={i} style={{ color:T.tx }}>{inl(line)}</div>;
      })}
    </div>
  );
}
function inl(t: any) {
  if (!t) return [];
  return String(t).split(/(\*\*.*?\*\*|`[^`]+`|\*[^*]+\*)/g).map((p,j) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={j}>{p.slice(2,-2)}</strong>;
    if (p.startsWith('`')  && p.endsWith('`'))  return <code key={j} style={{ background:'rgba(77,126,255,.16)', padding:'1px 6px', borderRadius:4, fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:T.accH }}>{p.slice(1,-1)}</code>;
    if (p.startsWith('*')  && p.endsWith('*'))  return <em key={j}>{p.slice(1,-1)}</em>;
    return p;
  });
}

const SUGGESTIONS = [
  'How does scaled dot-product attention work?',
  'Explain the text chunking and embedding pipeline',
  'Compare FAISS vs ChromaDB for production RAG',
  'How does conversational memory work in LangChain?',
];

/* ═══════════════════════════════════════════════════════
   CHAT APP
═══════════════════════════════════════════════════════ */
function ChatApp() {
  const [docs,      setDocs]      = useState<any[]>([]);
  const [aid,       setAid]       = useState<any>(null);
  const [chats,     setChats]     = useState<any>({});
  const [input,     setInput]     = useState('');
  const [loading,   setLoading]   = useState(false);
  const [modal,     setModal]     = useState(false);
  const [dragOver,  setDragOver]  = useState(false);
  const [selFile,   setSelFile]   = useState(null);
  const [docName,   setDocName]   = useState('');
  const [uploading, setUploading] = useState(false);
  const [upStep,    setUpStep]    = useState(0);
  const [exSrc,     setExSrc]     = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [hov,       setHov]       = useState(null);
  const [tab,       setTab]       = useState('chat');
  const endRef  = useRef(null);
  const fileRef = useRef(null);

  const doc  = docs.find(d => d.id === aid) || (docs.length > 0 ? docs[0] : { name: 'No Document Selected', color: '#333', pages:0, chunks:0, size:'0 MB' });
  const msgs = chats[aid] || [];

  useEffect(() => {
    async function loadData() {
      try {
        const [docsRes, histRes] = await Promise.all([
          api.get('/upload/documents'),
          api.get('/chat/history')
        ]);
        
        const cols = ['#ec4899','#14b8a6','#8b5cf6','#06b6d4','#f97316', '#4d7eff'];
        const formattedDocs = docsRes.data.map((d, i) => ({
          id: d._id,
          name: d.filename,
          pages: 1,
          size: 'Unknown',
          chunks: 10,
          date: new Date(d.upload_date).toLocaleDateString(),
          color: cols[i % cols.length],
          ctx: 'Processed via FastAPI'
        }));
        
        setDocs(formattedDocs);
        if (formattedDocs.length > 0) {
          setAid(formattedDocs[0].id);
        }
        
        const c = {};
        if (histRes.data && histRes.data.length > 0) {
           const messages = histRes.data[0].messages.map(m => ({
               id: m._id,
               role: m.role,
               content: m.content,
               ts: new Date(m.created_at).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
           }));
           formattedDocs.forEach(d => { c[d.id] = messages; });
        }
        setChats(c);
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, []);


  useEffect(() => { setTimeout(() => endRef.current?.scrollIntoView({ behavior:'smooth' }), 60); }, [msgs, loading]);

  const STAGES = ['Reading PDF','Chunking text','Generating embeddings','Storing vectors','Finalising index'];

  const onFile = e => { const f = e.target.files?.[0]; if (f) { setSelFile(f); setDocName(f.name); } };

  const doUpload = async () => {
    if (!selFile) return;
    setUploading(true); setUpStep(0);
    
    let step = 0;
    const iv = setInterval(() => { step++; if (step < 5) setUpStep(step); }, 600);
    
    try {
        const formData = new FormData();
        formData.append('file', selFile);
        const res = await api.post('/upload/pdf', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        clearInterval(iv);
        setUpStep(5);
        
        const cols = ['#ec4899','#14b8a6','#8b5cf6','#06b6d4','#f97316'];
        const nd = {
          id: res.data._id, 
          name: res.data.filename,
          pages: Math.max(1, Math.round(selFile.size/3000)),
          size:  (selFile.size/1048576).toFixed(1)+' MB',
          chunks: Math.floor(Math.random()*200)+60, 
          date: new Date(res.data.upload_date).toLocaleDateString(),
          color: cols[Math.floor(Math.random()*cols.length)],
          ctx: `Uploaded PDF "${docName}"`,
        };
        
        setDocs(p=>[...p,nd]); 
        setChats(p=>({...p,[nd.id]:[]}));
        
        setTimeout(() => { 
            setUploading(false); setModal(false); setDocName(''); setSelFile(null); setUpStep(0); setAid(nd.id); setTab('chat'); 
        }, 500);
        
    } catch (err) {
        clearInterval(iv);
        const errMsg = (err as any).response?.data?.detail || (err as any).message || "An unknown error occurred.";
        alert("Upload failed: " + errMsg);
        setUploading(false);
    }
  };

  const send = async (q?: string) => {
    const query = (q || input).trim(); if (!query || loading) return;
    setInput('');
    const ts = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
    const um = { role:'user', content:query, id:Date.now(), ts };
    const hist = [...msgs, um];
    
    const newChats = { ...chats };
    Object.keys(newChats).forEach(k => newChats[k] = [...newChats[k], um]);
    if (!newChats[aid]) newChats[aid] = hist;
    setChats(newChats); 
    setLoading(true);
    
    try {
      const res = await api.post('/chat/', { content: query });
      const reply = res.data.content;
      
      const am = { 
          role: 'assistant', 
          content: reply, 
          id: res.data._id || Date.now()+1, 
          ts: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
      };
      
      setChats(p => {
          const p2 = {...p};
          Object.keys(p2).forEach(k => p2[k] = [...p2[k], am]);
          return p2;
      });
      
    } catch(err) {
      const errMsg = (err as any).response?.data?.detail || (err as any).message || 'Request failed.';
      const em = { role:'assistant', content:`⚠️ Error: ${errMsg}`, id:Date.now()+1 };
      setChats(p => {
          const p2 = {...p};
          Object.keys(p2).forEach(k => p2[k] = [...p2[k], em]);
          return p2;
      });
    }
    setLoading(false);
  };

  const delDoc = (id, e) => { e.stopPropagation(); setDocs(p=>p.filter(d=>d.id!==id)); if(aid===id) setAid(docs.find(d=>d.id!==id)?.id||'d1'); };

  const PIPE_STEPS = [
    { n:'01', c:'#c084fc', l:'PDF Ingest',       d:'PyPDFLoader · PDFPlumber · OCR fallback' },
    { n:'02', c:'#6366f1', l:'Text Chunking',     d:'RecursiveCharacterTextSplitter 1000/200' },
    { n:'03', c:'#10b981', l:'Embed',             d:'text-embedding-3-small · 1536 dims' },
    { n:'04', c:'#f59e0b', l:'Vector Store',      d:'FAISS IVF flat · ChromaDB · Pinecone' },
    { n:'05', c:'#ec4899', l:'Similarity Search', d:'Cosine Top-K=4 · MMR diversity' },
    { n:'06', c:'#8b5cf6', l:'LLM Generation',    d:'claude-sonnet-4 · cited answers' },
  ];

  return (
    <div style={{ display:'flex', height:'100vh', background:T.bg, color:T.tx, fontFamily:"'Outfit',sans-serif", fontSize:14, overflow:'hidden', position:'relative' }}>
      {/* blob bg subtle in app too */}
      <div style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden' }}>
        {[
          { style:{ top:'-30%', left:'-20%', width:'55vw', height:'55vw', opacity:.28, animation:'blobMorph1 18s ease-in-out infinite' }, bg:`radial-gradient(circle, rgba(120,30,10,.15) 0%, rgba(60,15,5,.06) 45%, transparent 70%)` },
          { style:{ bottom:'-28%', right:'-18%', width:'50vw', height:'50vw', opacity:.22, animation:'blobMorph2 20s 4s ease-in-out infinite' }, bg:`radial-gradient(circle, rgba(139,92,246,.08) 0%, rgba(217,70,239,.03) 45%, transparent 70%)` },
        ].map((b,i)=>(
          <div key={i} style={{ position:'absolute', ...b.style, background:b.bg, filter:'blur(2px)' }}/>
        ))}
      </div>

      {/* ── UPLOAD MODAL ── */}
      {modal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.72)', backdropFilter:'blur(12px)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div className="fu" style={{ background:T.card, border:`1px solid ${T.bm}`, borderRadius:20, padding:32, width:460, maxWidth:'94vw', boxShadow:'0 40px 80px rgba(0,0,0,.7)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:22 }}>
              <div>
                <div style={{ fontWeight:800, fontSize:18 }}>Upload Document</div>
                <div style={{ color:T.mu, fontSize:13, marginTop:3 }}>Auto-chunked, embedded & indexed</div>
              </div>
              <button onClick={()=>{if(!uploading){setModal(false);setSelFile(null);setDocName('');}}} style={{ width:28,height:28,borderRadius:7,background:T.accG,border:`1px solid ${T.b}`,color:T.mu,cursor:'pointer',fontSize:16,display:'flex',alignItems:'center',justifyContent:'center' }}>✕</button>
            </div>

            <div onClick={()=>!uploading&&fileRef.current?.click()}
              onDragOver={e=>{e.preventDefault();setDragOver(true)}} onDragLeave={()=>setDragOver(false)}
              onDrop={e=>{e.preventDefault();setDragOver(false);const f=e.dataTransfer.files?.[0];if(f){setSelFile(f);setDocName(f.name);}}}
              style={{ border:`2px dashed ${dragOver?T.acc:T.b}`, borderRadius:14, padding:'26px 20px', textAlign:'center', background:dragOver?T.accG:'transparent', transition:'all .2s', cursor:'pointer', marginBottom:16 }}>
              <div style={{ width:50,height:50,borderRadius:13,background:T.accG,border:`1px solid ${T.accB}`,display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 12px',color:T.acc }}><IUp/></div>
              {selFile ? (
                <div><div style={{ fontWeight:600,color:T.acc,fontSize:15 }}>{selFile.name}</div><div style={{ color:T.mu,fontSize:12,marginTop:3 }}>{(selFile.size/1048576).toFixed(2)} MB · from device ✓</div></div>
              ) : (
                <div><div style={{ fontWeight:600,fontSize:15,marginBottom:4 }}>Drop PDF here or click to browse</div><div style={{ color:T.mu,fontSize:13 }}>Supports .pdf files up to 50 MB</div></div>
              )}
              <input ref={fileRef} type="file" accept="application/pdf,.pdf" onChange={onFile} style={{ display:'none' }}/>
            </div>

            <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:14 }}><div style={{ flex:1,height:1,background:T.b }}/><span style={{ color:T.du,fontSize:11,fontFamily:"'JetBrains Mono',monospace",whiteSpace:'nowrap' }}>or type name</span><div style={{ flex:1,height:1,background:T.b }}/></div>
            <input value={docName} onChange={e=>setDocName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&doUpload()} placeholder="e.g. Annual Report 2025.pdf"
              style={{ width:'100%',background:T.el,border:`1px solid ${T.b}`,borderRadius:10,padding:'11px 14px',color:T.tx,fontSize:14,marginBottom:16,outline:'none' }}
              onFocus={e=>e.target.style.borderColor=T.accB} onBlur={e=>e.target.style.borderColor=T.b}/>

            {uploading && (
              <div style={{ marginBottom:16 }}>
                <div style={{ display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:7 }}>
                  <span style={{ color:T.acc,fontFamily:"'JetBrains Mono',monospace" }}>{STAGES[Math.min(upStep-1,4)]}</span>
                  <span style={{ color:T.mu,fontFamily:"'JetBrains Mono',monospace" }}>{Math.min(upStep*20,100)}%</span>
                </div>
                <div style={{ background:T.el,borderRadius:100,height:4,overflow:'hidden' }}>
                  <div style={{ background:`linear-gradient(90deg,${T.acc},#6366f1)`,height:'100%',width:`${Math.min(upStep*20,100)}%`,borderRadius:100,transition:'width .45s ease',boxShadow:`0 0 10px ${T.acc}` }}/>
                </div>
                <div style={{ display:'flex',gap:5,marginTop:9,flexWrap:'wrap' }}>
                  {STAGES.map((s,i)=><span key={s} style={{ fontSize:10,padding:'3px 9px',borderRadius:20,fontFamily:"'JetBrains Mono',monospace",background:upStep>i?T.accG:'rgba(255,255,255,.03)',color:upStep>i?T.acc:T.du,border:`1px solid ${upStep>i?T.accB:T.b}`,transition:'all .3s' }}>{s}</span>)}
                </div>
              </div>
            )}

            <div style={{ display:'flex',gap:10 }}>
              <button onClick={()=>{if(!uploading){setModal(false);setSelFile(null);setDocName('');}}} style={{ flex:1,padding:12,background:'none',border:`1px solid ${T.b}`,borderRadius:10,color:T.mu,cursor:'pointer',fontSize:14 }}>Cancel</button>
              <button onClick={doUpload} disabled={uploading||!docName.trim()} style={{ flex:2,padding:12,background:uploading||!docName.trim()?T.el:`linear-gradient(135deg,${T.acc},#2a4fcc)`,border:'none',borderRadius:10,color:uploading||!docName.trim()?T.du:'#fff',cursor:uploading||!docName.trim()?'not-allowed':'pointer',fontWeight:700,fontSize:14,transition:'all .2s',boxShadow:!uploading&&docName.trim()?`0 4px 20px rgba(77,126,255,.3)`:'none' }}>
                {uploading?'Processing…':'Upload & Index'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SIDEBAR ── */}
      <aside style={{ width:collapsed?58:256, background:'rgba(15,15,15,.95)', backdropFilter:'blur(16px)', borderRight:`1px solid ${T.b}`, display:'flex', flexDirection:'column', flexShrink:0, transition:'width .25s cubic-bezier(.4,0,.2,1)', overflow:'hidden', zIndex:10 }}>
        <div style={{ padding:collapsed?'16px 11px':'16px 18px', borderBottom:`1px solid ${T.b}`, display:'flex', alignItems:'center', gap:12, minHeight:66 }}>
          <Logo/>
          {!collapsed && <div>
            <div style={{ fontWeight:800, fontSize:15, letterSpacing:.4 }}>NexusRAG</div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:T.acc, letterSpacing:1.2 }}>ENTERPRISE PLATFORM</div>
          </div>}
        </div>

        <div style={{ padding:'10px 8px', borderBottom:`1px solid ${T.b}` }}>
          {[
            { id:'chat', l:'Chat', icon:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
            { id:'pipeline', l:'Pipeline', icon:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
            { id:'settings', l:'Settings', icon:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
          ].map(({id,l,icon})=>(
            <button key={id} onClick={()=>setTab(id)} title={collapsed?l:''} style={{ width:'100%',display:'flex',alignItems:'center',gap:10,padding:'9px 10px',borderRadius:9,background:tab===id?T.accG:'none',border:`1px solid ${tab===id?T.accB:'transparent'}`,color:tab===id?T.acc:T.mu,cursor:'pointer',fontSize:13,fontWeight:tab===id?600:400,marginBottom:2,transition:'all .15s',justifyContent:collapsed?'center':'flex-start' }}>
              {icon}{!collapsed&&l}
            </button>
          ))}
        </div>

        {!collapsed && (
          <div style={{ flex:1,overflowY:'auto',padding:'10px 8px' }}>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'6px 6px 10px',color:T.du,fontSize:10,fontFamily:"'JetBrains Mono',monospace",letterSpacing:'.08em',textTransform:'uppercase' }}>
              <span>Documents</span>
              <span style={{ background:T.accG,color:T.acc,borderRadius:20,padding:'1px 7px',border:`1px solid ${T.accB}` }}>{docs.length}</span>
            </div>
            {docs.map(d=>(
              <div key={d.id} onClick={()=>{setAid(d.id);setTab('chat');}} onMouseEnter={()=>setHov(d.id)} onMouseLeave={()=>setHov(null)} style={{ display:'flex',alignItems:'center',gap:9,padding:'8px 8px',borderRadius:10,cursor:'pointer',background:aid===d.id?T.accG:hov===d.id?'rgba(255,255,255,.03)':'transparent',border:`1px solid ${aid===d.id?T.accB:'transparent'}`,marginBottom:2,transition:'all .15s' }}>
                <IFile c={d.color}/>
                <div style={{ flex:1,overflow:'hidden' }}>
                  <div style={{ fontSize:12,fontWeight:500,color:aid===d.id?T.acc:T.tx,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{d.name}</div>
                  <div style={{ fontSize:10,color:T.du,fontFamily:"'JetBrains Mono',monospace" }}>{d.chunks} chunks · {d.date}</div>
                </div>
                {hov===d.id&&<button onClick={e=>delDoc(d.id,e)} style={{ background:'none',border:'none',color:T.mu,cursor:'pointer',padding:'3px',borderRadius:4,display:'flex',opacity:.6 }}><IDel/></button>}
              </div>
            ))}
          </div>
        )}

        <div style={{ padding:'8px 8px',borderTop:`1px solid ${T.b}` }}>
          <button onClick={()=>setModal(true)} title={collapsed?'Upload PDF':''} style={{ width:'100%',display:'flex',alignItems:'center',justifyContent:collapsed?'center':'flex-start',gap:9,padding:'10px 10px',borderRadius:9,background:T.accG,border:`1px solid ${T.accB}`,color:T.acc,cursor:'pointer',fontSize:13,fontWeight:600,marginBottom:6,transition:'all .15s' }}
            onMouseEnter={e=>e.currentTarget.style.background='rgba(77,126,255,.2)'}
            onMouseLeave={e=>e.currentTarget.style.background=T.accG}>
            <IUp/>{!collapsed&&'Upload PDF'}
          </button>
          <button onClick={()=>setCollapsed(p=>!p)} style={{ width:'100%',display:'flex',alignItems:'center',justifyContent:collapsed?'center':'flex-start',gap:9,padding:'8px 10px',borderRadius:9,background:'none',border:'none',color:T.du,cursor:'pointer',fontSize:12 }}>
            {collapsed?<IChevR/>:<IChevL/>}{!collapsed&&'Collapse'}
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={{ flex:1,display:'flex',flexDirection:'column',overflow:'hidden',zIndex:1 }}>
        {/* topbar */}
        <header style={{ height:66,borderBottom:`1px solid ${T.b}`,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 24px',flexShrink:0,background:'rgba(15,15,15,.85)',backdropFilter:'blur(20px)' }}>
          <div style={{ display:'flex',alignItems:'center',gap:14 }}>
            <div style={{ width:36,height:36,borderRadius:10,background:doc.color+'15',border:`1px solid ${doc.color}44`,display:'flex',alignItems:'center',justifyContent:'center' }}><IFile c={doc.color}/></div>
            <div>
              <div style={{ fontWeight:600,fontSize:15 }}>{doc.name}</div>
              <div style={{ fontSize:11,color:T.du,fontFamily:"'JetBrains Mono',monospace" }}>{doc.pages} pages · {doc.chunks} chunks · {doc.size}</div>
            </div>
            <div style={{ display:'flex',alignItems:'center',gap:5,padding:'4px 10px',borderRadius:20,background:T.grnG,color:T.grn,fontSize:10,border:`1px solid rgba(34,211,160,.2)`,fontFamily:"'JetBrains Mono',monospace",letterSpacing:.5 }}>
              <span style={{ width:5,height:5,borderRadius:'50%',background:T.grn,boxShadow:`0 0 6px ${T.grn}`,display:'inline-block' }}/>INDEXED
            </div>
          </div>
          <div style={{ display:'flex',gap:8,alignItems:'center' }}>
            {msgs.length>0&&tab==='chat'&&<button onClick={()=>setChats(p=>({...p,[aid]:[]}))} style={{ display:'flex',alignItems:'center',gap:6,padding:'7px 13px',background:'none',border:`1px solid ${T.b}`,borderRadius:9,color:T.mu,cursor:'pointer',fontSize:12 }}><IClear/>Clear</button>}

            <div style={{ width:34,height:34,borderRadius:9,background:`linear-gradient(135deg,${T.acc},#2a4fcc)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:800,color:'#fff' }}>EN</div>
          </div>
        </header>

        {/* ── CHAT TAB ── */}
        {tab==='chat'&&(
          <div style={{ flex:1,display:'flex',flexDirection:'column',overflow:'hidden' }}>
            <div style={{ flex:1,overflowY:'auto',padding:'24px' }}>
              {msgs.length===0?(
                <div className="fu" style={{ maxWidth:560,margin:'40px auto',textAlign:'center' }}>
                  <div style={{ width:72,height:72,borderRadius:20,background:doc.color+'12',border:`1px solid ${doc.color}35`,display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 20px' }}><IFile c={doc.color}/></div>
                  <div style={{ fontWeight:800,fontSize:22,marginBottom:8 }}>{doc.name}</div>
                  <div style={{ color:T.mu,lineHeight:1.65,marginBottom:30,fontSize:14 }}>Semantic search across <span style={{ color:T.acc,fontFamily:"'JetBrains Mono',monospace" }}>{doc.chunks}</span> embedded chunks · top-4 cosine retrieval · cited answers</div>
                  <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10 }}>
                    {SUGGESTIONS.map(s=>(
                      <button key={s} onClick={()=>send(s)} style={{ padding:'13px 14px',background:T.card,border:`1px solid ${T.b}`,borderRadius:12,color:T.tx,cursor:'pointer',fontSize:13,textAlign:'left',lineHeight:1.55,transition:'all .15s' }}
                        onMouseEnter={e=>{e.currentTarget.style.borderColor=T.accB;e.currentTarget.style.background=T.accG;}}
                        onMouseLeave={e=>{e.currentTarget.style.borderColor=T.b;e.currentTarget.style.background=T.card;}}>
                        <span style={{ color:T.acc,marginRight:6,fontSize:11,fontFamily:"'JetBrains Mono',monospace" }}>›</span>{s}
                      </button>
                    ))}
                  </div>
                </div>
              ):(
                <div style={{ maxWidth:800,margin:'0 auto',display:'flex',flexDirection:'column',gap:18 }}>
                  {msgs.map(m=>(
                    <div key={m.id} className="fu" style={{ display:'flex',flexDirection:'column',alignItems:m.role==='user'?'flex-end':'flex-start' }}>
                      <div style={{ display:'flex',alignItems:'flex-start',gap:11,maxWidth:'85%',flexDirection:m.role==='user'?'row-reverse':'row' }}>
                        {m.role==='assistant'
                          ?<div style={{ width:32,height:32,borderRadius:10,background:T.accG,border:`1px solid ${T.accB}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}><IAI/></div>
                          :<div style={{ width:32,height:32,borderRadius:10,background:`linear-gradient(135deg,${T.acc},#2a4fcc)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:800,color:'#fff',flexShrink:0 }}>U</div>
                        }
                        <div style={{ background:m.role==='user'?T.userB:T.card,border:`1px solid ${m.role==='user'?T.accB:T.b}`,borderRadius:m.role==='user'?'16px 4px 16px 16px':'4px 16px 16px 16px',padding:'13px 16px',flex:1 }}>
                          {m.role==='user'?<div style={{ color:T.userT,lineHeight:1.7 }}>{m.content}</div>:<MD text={m.content}/>}
                          {m.ts&&<div style={{ fontSize:10,color:T.du,marginTop:8,fontFamily:"'JetBrains Mono',monospace" }}>{m.ts}</div>}
                        </div>
                      </div>
                      {m.sources&&(
                        <div style={{ marginTop:8,marginLeft:43,display:'flex',gap:6,flexWrap:'wrap' }}>
                          {m.sources.map(src=>(
                            <button key={src.id} onClick={()=>setExSrc(exSrc===`${m.id}-${src.id}`?null:`${m.id}-${src.id}`)} style={{ display:'flex',alignItems:'center',gap:5,padding:'4px 10px',background:exSrc===`${m.id}-${src.id}`?T.accG:'rgba(77,126,255,.04)',border:`1px solid ${exSrc===`${m.id}-${src.id}`?T.accB:T.b}`,borderRadius:20,color:exSrc===`${m.id}-${src.id}`?T.acc:T.du,cursor:'pointer',fontSize:11,fontFamily:"'JetBrains Mono',monospace",transition:'all .15s' }}>
                              <ISrc/> chunk {src.chunk} · p.{src.page} · {(src.score*100).toFixed(0)}%
                            </button>
                          ))}
                          {exSrc&&exSrc.startsWith(String(m.id))&&(()=>{
                            const src=m.sources.find(s=>`${m.id}-${s.id}`===exSrc);
                            return src&&(
                              <div style={{ width:'100%',marginTop:6,background:T.el,border:`1px solid ${T.bm}`,borderRadius:12,padding:'14px 16px' }}>
                                <div style={{ display:'flex',alignItems:'center',gap:7,marginBottom:8 }}>
                                  <ISrc/><span style={{ fontSize:10,color:T.mu,fontFamily:"'JetBrains Mono',monospace",letterSpacing:.3 }}>CHUNK {src.chunk} · {doc.name} · PAGE {src.page}</span>
                                  <span style={{ marginLeft:'auto',background:T.accG,color:T.acc,borderRadius:20,padding:'2px 9px',fontSize:10,fontFamily:"'JetBrains Mono',monospace",border:`1px solid ${T.accB}` }}>score {src.score}</span>
                                </div>
                                <div style={{ fontSize:13,color:T.mu,fontStyle:'italic',lineHeight:1.75,borderLeft:`2px solid ${T.accB}`,paddingLeft:14 }}>{src.excerpt}</div>
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  ))}
                  {loading&&(
                    <div style={{ display:'flex',gap:11,alignItems:'flex-start' }}>
                      <div style={{ width:32,height:32,borderRadius:10,background:T.accG,border:`1px solid ${T.accB}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}><IAI/></div>
                      <div style={{ background:T.card,border:`1px solid ${T.b}`,borderRadius:'4px 16px 16px 16px',padding:'15px 20px',display:'flex',gap:8,alignItems:'center' }}>
                        {[0,1,2].map(i=><div key={i} className={`d${i+1}`} style={{ width:7,height:7,borderRadius:'50%',background:T.acc,boxShadow:`0 0 6px ${T.acc}` }}/>)}
                      </div>
                    </div>
                  )}
                  <div ref={endRef}/>
                </div>
              )}
            </div>
            <div style={{ padding:'14px 24px 20px',borderTop:`1px solid ${T.b}`,background:'rgba(15,15,15,.85)',backdropFilter:'blur(20px)' }}>
              <div style={{ maxWidth:800,margin:'0 auto' }}>
                <div style={{ display:'flex',gap:10,alignItems:'flex-end',background:T.el,border:`1px solid ${T.bm}`,borderRadius:14,padding:'11px 14px 11px 18px' }}>
                  <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder={`Ask anything about ${doc.name}…`} rows={1} style={{ flex:1,background:'none',border:'none',color:T.tx,fontFamily:"'Outfit',sans-serif",fontSize:14,resize:'none',outline:'none',lineHeight:1.6,maxHeight:120,overflowY:'auto' }}/>
                  <button onClick={()=>send()} disabled={!input.trim()||loading} style={{ width:38,height:38,borderRadius:10,background:!input.trim()||loading?T.panel:`linear-gradient(135deg,${T.acc},#a855f7)`,border:'none',cursor:!input.trim()||loading?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center',color:!input.trim()||loading?T.du:'#fff',flexShrink:0,transition:'all .15s',boxShadow:!input.trim()||loading?'none':`0 4px 15px rgba(139,92,246,.4)` }}><ISend/></button>
                </div>
                <div style={{ marginTop:8,color:T.du,fontSize:11,textAlign:'center',fontFamily:"'JetBrains Mono',monospace",letterSpacing:.3 }}>
                  FAISS · cosine similarity · top-4 retrieval · claude-sonnet-4 · {doc.chunks} chunks
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PIPELINE TAB ── */}
        {tab==='pipeline'&&(
          <div style={{ flex:1,overflowY:'auto',padding:'28px 28px' }}>
            <div style={{ maxWidth:860,margin:'0 auto' }}>
              <h2 style={{ fontWeight:800,fontSize:24,marginBottom:6 }}>RAG Pipeline Architecture</h2>
              <p style={{ color:T.mu,fontSize:14,marginBottom:26 }}>End-to-end document intelligence — from raw PDF to cited LLM answer</p>
              <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:24 }}>
                {PIPE_STEPS.map((p,i)=>(
                  <div key={i} style={{ background:T.card,border:`1px solid ${T.b}`,borderRadius:14,padding:'20px 18px',position:'relative',overflow:'hidden',transition:'all .2s',cursor:'default' }}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=p.c+'66';e.currentTarget.style.boxShadow=`0 0 24px ${p.c}22`;}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=T.b;e.currentTarget.style.boxShadow='none';}}>
                    <div style={{ position:'absolute',top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${p.c},${p.c}00)`,borderRadius:'14px 14px 0 0' }}/>
                    <div style={{ width:36,height:36,borderRadius:10,background:p.c+'18',border:`1px solid ${p.c}44`,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:12 }}>
                      <span style={{ color:p.c,fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:12 }}>{p.n}</span>
                    </div>
                    <div style={{ fontWeight:700,fontSize:14,marginBottom:5 }}>{p.l}</div>
                    <div style={{ color:T.mu,fontSize:12,lineHeight:1.55,fontFamily:"'JetBrains Mono',monospace" }}>{p.d}</div>
                  </div>
                ))}
              </div>
              <div style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,background:T.card,border:`1px solid ${T.b}`,borderRadius:14,padding:'20px 22px' }}>
                {[{l:'Documents',v:docs.length,c:T.acc},{l:'Chunks',v:docs.reduce((s,d)=>s+d.chunks,0),c:'#6366f1'},{l:'Pages',v:docs.reduce((s,d)=>s+d.pages,0),c:T.grn},{l:'Queries',v:Object.values(chats).reduce((s: number, m)=>s+(m as any[]).filter(x=>x.role==='user').length,0),c:T.warn}].map(st=>(
                  <div key={st.l} style={{ background:T.el,borderRadius:10,padding:'16px 14px',textAlign:'center' }}>
                    <div style={{ fontWeight:900,fontSize:28,color:st.c,textShadow:`0 0 20px ${st.c}55` }}>{st.v}</div>
                    <div style={{ fontSize:11,color:T.mu,fontFamily:"'JetBrains Mono',monospace",marginTop:3 }}>{st.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── SETTINGS TAB ── */}
        {tab==='settings'&&(
          <div style={{ flex:1,overflowY:'auto',padding:'28px 28px' }}>
            <div style={{ maxWidth:680,margin:'0 auto' }}>
              <h2 style={{ fontWeight:800,fontSize:24,marginBottom:6 }}>Configuration</h2>
              <p style={{ color:T.mu,fontSize:14,marginBottom:26 }}>RAG pipeline, LLM and platform settings</p>
              {[
                {g:'LLM Provider',rows:[['Model','claude-sonnet-4-20250514'],['Temperature','0.10'],['Max Tokens','1000'],['Streaming','Enabled']]},
                {g:'Chunking',rows:[['Splitter','RecursiveCharacterTextSplitter'],['Chunk Size','1000 chars'],['Overlap','200 chars'],['Separators','\\n\\n · \\n · space']]},
                {g:'Retrieval',rows:[['Vector Store','FAISS IVF flat'],['Embedding','text-embedding-3-small'],['Top-K','4'],['Threshold','0.70']]},
                {g:'Security',rows:[['Authentication','JWT Bearer tokens'],['Password','bcrypt · 12 rounds'],['Rate Limit','60 req/min'],['File Limit','50 MB']]},
              ].map(grp=>(
                <div key={grp.g} style={{ background:T.card,border:`1px solid ${T.b}`,borderRadius:14,padding:'18px 20px',marginBottom:14 }}>
                  <div style={{ fontWeight:700,fontSize:14,marginBottom:14,paddingBottom:10,borderBottom:`1px solid ${T.b}`,color:T.acc }}>{grp.g}</div>
                  {grp.rows.map(([k,v])=>(
                    <div key={k} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:`1px solid ${T.b}` }}>
                      <span style={{ fontSize:14,color:T.tx }}>{k}</span>
                      <span style={{ background:T.el,border:`1px solid ${T.b}`,borderRadius:7,padding:'4px 11px',fontSize:11,color:T.tx,fontFamily:"'JetBrains Mono',monospace" }}>{v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   LANDING PAGE — NeuroFlux Style (Video Reference)
═══════════════════════════════════════════════════════ */
function LandingPage({ onEnter }: { onEnter: () => void }) {
  const [hovCta, setHovCta] = useState(false);

  const [hovGetStarted, setHovGetStarted] = useState(false);



  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100vh',
      background: '#0a0a0a',
      color: '#e8eeff',
      fontFamily: "'Outfit',sans-serif",
      overflow: 'hidden',
    }}>
      {/* ── Warm dark gradient background ── */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        {/* Deep warm gradient from bottom-left */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, width: '70%', height: '80%',
          background: 'radial-gradient(ellipse at 20% 90%, rgba(120,30,10,.18) 0%, rgba(60,15,5,.08) 40%, transparent 70%)',
        }} />
        {/* Subtle center warm glow */}
        <div style={{
          position: 'absolute', top: '50%', left: '40%', transform: 'translate(-50%,-50%)',
          width: '60vw', height: '60vh',
          background: 'radial-gradient(ellipse at center, rgba(80,25,10,.06) 0%, transparent 60%)',
        }} />
      </div>

      {/* ════════════════════════════════════════
           NAVBAR
      ════════════════════════════════════════ */}
      <nav style={{
        position: 'relative', zIndex: 20,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 40px',
        height: 72,
      }}>
        {/* Left: Brand + Menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Brand pill */}
          <div style={{
            padding: '8px 20px',
            background: 'rgba(255,255,255,.07)',
            border: '1px solid rgba(255,255,255,.1)',
            borderRadius: 10,
            fontSize: 15,
            fontWeight: 700,
            color: '#fff',
            letterSpacing: .5,
            backdropFilter: 'blur(10px)',
          }}>NexusRAG</div>


        </div>

        {/* Right: Get Started button */}
        <button
          onClick={onEnter}
          onMouseEnter={() => setHovGetStarted(true)}
          onMouseLeave={() => setHovGetStarted(false)}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 24px',
            background: hovGetStarted ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.05)',
            border: '1px solid rgba(255,255,255,.1)',
            borderRadius: 10,
            color: '#fff',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all .25s',
            backdropFilter: 'blur(10px)',
          }}
        >
          Get Started
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" />
          </svg>
        </button>
      </nav>

      {/* ════════════════════════════════════════
           HERO — Seamless Video Layout
      ════════════════════════════════════════ */}
      <div style={{
        position: 'relative', zIndex: 5,
        display: 'flex',
        height: 'calc(100vh - 72px)',
        padding: '0 40px',
      }}>
        {/* ── LEFT CONTENT ── */}
        <div style={{
          width: '50%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingRight: 40,
          position: 'relative',
          zIndex: 10,
        }}>
          {/* Vertical accent line */}
          <div style={{
            position: 'absolute',
            left: -8,
            top: '22%',
            height: 50,
            width: 2,
            background: 'rgba(255,255,255,.12)',
            borderRadius: 2,
          }} />

          {/* Badge */}
          <div className="fu" style={{
            display: 'inline-flex', alignSelf: 'flex-start',
            alignItems: 'center', gap: 10,
            marginBottom: 32, marginLeft: 12,
          }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: '#eab308',
              boxShadow: '0 0 12px rgba(234,179,8,.5)',
              display: 'inline-block',
            }} />
            <span style={{
              fontSize: 13, fontWeight: 400,
              color: 'rgba(255,255,255,.5)',
              letterSpacing: .5,
            }}>AI Infrastructure for the Intelligent Era</span>
          </div>

          {/* Main Heading */}
          <h1 className="fu" style={{
            fontSize: 'clamp(2.8rem, 4.2vw, 4.5rem)',
            fontWeight: 400,
            lineHeight: 1.15,
            letterSpacing: '-0.01em',
            color: '#fff',
            marginBottom: 28,
            marginLeft: 12,
            animationDelay: '.1s',
          }}>
            Build, Scale &<br />
            Automate with<br />
            <span style={{ fontWeight: 400 }}>Adaptive AI</span>
          </h1>

          {/* Subtitle */}
          <p className="fu" style={{
            fontSize: 15.5,
            color: 'rgba(255,255,255,.35)',
            maxWidth: 440,
            lineHeight: 1.7,
            marginBottom: 40,
            fontWeight: 400,
            marginLeft: 12,
            animationDelay: '.2s',
          }}>
            Our advanced AI engine analyzes data, predicts outcomes, and continuously adapts — transforming complexity into clear, autonomous decisions.
          </p>

          {/* CTA Buttons */}
          <div className="fu" style={{
            display: 'flex', alignItems: 'center', gap: 28,
            marginLeft: 12,
            animationDelay: '.3s',
          }}>
            {/* Get Started Free — white outlined */}
            <button
              onClick={onEnter}
              onMouseEnter={() => setHovCta(true)}
              onMouseLeave={() => setHovCta(false)}
              style={{
                padding: '15px 34px',
                background: hovCta ? '#fff' : 'transparent',
                border: '1.5px solid rgba(255,255,255,.85)',
                borderRadius: 6,
                color: hovCta ? '#0a0a0a' : '#fff',
                fontSize: 15,
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all .3s cubic-bezier(.4,0,.2,1)',
                letterSpacing: .3,
              }}
            >Get Started Free</button>


          </div>

          {/* Vertical "TODOS" text on far left edge */}
          <div style={{
            position: 'absolute', left: -32, top: '55%',
            transform: 'rotate(-90deg) translateX(-50%)',
            fontSize: 9, fontWeight: 600, letterSpacing: 3,
            color: 'rgba(255,255,255,.12)',
            fontFamily: "'JetBrains Mono',monospace",
            textTransform: 'uppercase',
          }}>Tasks</div>
        </div>

        {/* ── RIGHT: Hero 3D Video Player Column ── */}
        <div style={{
          width: '50%',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          zIndex: 5,
        }}>
          {/* Wrapper div that guarantees standard CSS blending, masking, and filters are applied to bypass GPU composition overlay bugs */}
          <div style={{
            position: 'relative',
            width: '120%',
            height: '120%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mixBlendMode: 'screen',
            filter: 'contrast(1.35) brightness(0.85)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.15) 68%, rgba(0,0,0,0) 80%)',
            maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.15) 68%, rgba(0,0,0,0) 80%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}>
            <video
              src="/hero-3d.mp4"
              autoPlay
              loop
              muted
              playsInline
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            />
          </div>

          {/* Subtle warm glow behind the video sculpture */}
          <div style={{
            position: 'absolute',
            width: '80%', height: '80%',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(180,80,20,.08) 0%, transparent 60%)',
            filter: 'blur(50px)',
            zIndex: 1,
          }} />
        </div>
      </div>


    </div>
  );
}



/* ═══════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════ */
export default function Root() {
  const [view, setView] = useState<'landing' | 'app'>('landing');

  return (
    <div>
      <GS/>
      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <LandingPage onEnter={() => setView('app')} />
          </motion.div>
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <ChatApp />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

