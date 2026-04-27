import { useNavigate } from "react-router-dom";

export default function Landing() {
  const nav = useNavigate();
  const S = {
    page: { minHeight:"100vh", background:"var(--bg)" },
    nav:  { display:"flex", justifyContent:"space-between", alignItems:"center",
            padding:"20px 48px", borderBottom:"1px solid var(--border)" },
    brand:{ fontFamily:"var(--fd)", fontSize:22, letterSpacing:"-0.5px" },
    hero: { display:"flex", flexDirection:"column", alignItems:"center",
            justifyContent:"center", padding:"80px 40px", textAlign:"center" },
    pill: { display:"inline-flex", alignItems:"center", gap:8,
            background:"rgba(108,99,255,.1)", border:"1px solid rgba(108,99,255,.3)",
            padding:"6px 18px", borderRadius:"100px", fontSize:12, color:"var(--accent2)",
            fontFamily:"var(--fm)", letterSpacing:".06em", marginBottom:32, textTransform:"uppercase" },
    h1:   { fontFamily:"var(--fd)", fontSize:"clamp(44px,8vw,88px)", fontWeight:800,
            lineHeight:1.0, letterSpacing:"-3px", marginBottom:22 },
    p:    { fontSize:18, color:"var(--text2)", maxWidth:520, lineHeight:1.7,
            marginBottom:44, fontWeight:300 },
    btns: { display:"flex", gap:14, flexWrap:"wrap", justifyContent:"center", marginBottom:64 },
  };
  const feats = [
    { i:"🤖", h:"Live AI Opponent",   p:"Intelligent counter-arguments adapting to your difficulty level." },
    { i:"📊", h:"5-Criteria Scoring", p:"Graded on Logic, Evidence, Relevance, Clarity, and Strength." },
    { i:"🏆", h:"XP & Levels",        p:"Earn XP every debate, rise from Novice to Legend." },
    { i:"💾", h:"Zero Setup",         p:"No database required. All data saved locally — just run and go." },
  ];
  return (
    <div style={S.page}>
      <nav style={S.nav}>
        <div style={S.brand}>Debate<span style={{color:"var(--accent2)"}}>AI</span></div>
        <div style={{display:"flex",gap:12}}>
          <button className="btn-outline" onClick={()=>nav("/login")}    style={{padding:"9px 22px"}}>Sign In</button>
          <button className="btn-primary" onClick={()=>nav("/register")} style={{padding:"9px 22px"}}>Get Started</button>
        </div>
      </nav>
      <div style={S.hero}>
        <div style={S.pill}>⚡ Zero Setup · Just Run</div>
        <h1 style={S.h1}>
          Master the Art<br/>of{" "}
          <span style={{background:"linear-gradient(135deg,var(--accent),var(--gold))",
            WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Debate</span>
        </h1>
        <p style={S.p}>Practice unlimited topics against a live AI opponent. Get scored, earn XP, level up. No database, no cloud, no setup.</p>
        <div style={S.btns}>
          <button className="btn-primary" onClick={()=>nav("/register")} style={{padding:"15px 44px",fontSize:16}}>
            Start Debating — Free
          </button>
          <button className="btn-outline" onClick={()=>nav("/login")}    style={{padding:"15px 44px",fontSize:16}}>
            Sign In
          </button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,maxWidth:900,width:"100%"}}>
          {feats.map(f=>(
            <div key={f.h} style={{background:"var(--bg3)",border:"1px solid var(--border)",
              borderRadius:"var(--rl)",padding:"26px 22px",textAlign:"left",transition:"all .22s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--accent)";e.currentTarget.style.transform="translateY(-4px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.transform="none"}}>
              <div style={{fontSize:26,marginBottom:12}}>{f.i}</div>
              <h3 style={{fontSize:14,fontWeight:600,marginBottom:7}}>{f.h}</h3>
              <p style={{fontSize:13,color:"var(--text2)",lineHeight:1.6}}>{f.p}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
