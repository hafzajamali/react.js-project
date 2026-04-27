import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Results() {
  const nav = useNavigate();
  const loc = useLocation();
  const { result, topic, topicIcon, diff, rounds } = loc.state || {};
  const [anim, setAnim] = useState(false);

  useEffect(()=>{ setTimeout(()=>setAnim(true),100); if(!result) nav("/dashboard"); },[]);
  if (!result) return null;

  const total  = result.score || 0;
  const trophy = total>=80?"🏆":total>=60?"🥈":"🎖️";
  const verdict= total>=80?"Excellent Performance":total>=60?"Solid Effort":"Keep Practicing";

  const criteria = [
    {key:"scoreLogic",l:"Logic"},{key:"scoreEvidence",l:"Evidence"},
    {key:"scoreRelevance",l:"Relevance"},{key:"scoreClarity",l:"Clarity"},
    {key:"scoreStrength",l:"Strength"},
  ];

  const fbCard = (title, items, color) => items?.length>0 && (
    <div style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--rl)",padding:22,marginBottom:14}}>
      <div style={{fontSize:15,fontWeight:700,marginBottom:12}}>{title}</div>
      {items.map((s,i)=>(
        <div key={i} style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:9,
          fontSize:13,lineHeight:1.6,color:"var(--text2)"}}>
          <span style={{color,flexShrink:0,marginTop:2}}>{color==="var(--green)"?"✓":color==="var(--gold)"?"△":"→"}</span>
          <span>{s}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:"var(--bg)",padding:"44px 28px",overflowY:"auto"}}>
      <div style={{maxWidth:700,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{fontSize:52,marginBottom:14}}>{trophy}</div>
          <h1 style={{fontFamily:"var(--fd)",fontSize:34,fontWeight:800,marginBottom:8}}>{verdict}</h1>
          <div style={{color:"var(--text2)",fontSize:13,fontFamily:"var(--fm)"}}>
            {topicIcon} {topic} · {diff} · {rounds} rounds
          </div>
          <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"var(--gold-dim)",
            border:"1px solid rgba(232,184,75,.3)",padding:"8px 20px",borderRadius:"100px",
            fontSize:14,color:"var(--gold)",fontWeight:600,marginTop:14}}>
            ⚡ +{result.xpGained} XP earned
          </div>
        </div>

        {/* Ring */}
        <div style={{width:148,height:148,borderRadius:"50%",margin:"0 auto 28px",
          background:`conic-gradient(var(--accent) ${total}%, var(--surface2) 0)`,
          display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
          <div style={{position:"absolute",inset:10,borderRadius:"50%",background:"var(--bg3)"}}/>
          <div style={{position:"relative",zIndex:1,textAlign:"center"}}>
            <div style={{fontFamily:"var(--fd)",fontSize:42,fontWeight:800,lineHeight:1}}>{total}</div>
            <div style={{fontSize:13,color:"var(--text3)",fontFamily:"var(--fm)"}}>/100</div>
          </div>
        </div>

        {/* Breakdown */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:28}}>
          {criteria.map(c=>{
            const val = result[c.key]||0;
            return (
              <div key={c.key} style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--r)",padding:17}}>
                <div style={{fontSize:11,color:"var(--text3)",textTransform:"uppercase",letterSpacing:".08em",fontFamily:"var(--fm)",marginBottom:8}}>{c.l}</div>
                <div style={{height:5,background:"var(--surface2)",borderRadius:3,marginBottom:8,overflow:"hidden"}}>
                  <div style={{height:"100%",borderRadius:3,width:anim?`${(val/20)*100}%`:"0%",
                    background:"linear-gradient(90deg,var(--accent),var(--gold))",transition:"width 1s ease"}}/>
                </div>
                <div style={{fontFamily:"var(--fd)",fontSize:22,fontWeight:800}}>
                  {val} <span style={{fontSize:12,color:"var(--text3)",fontWeight:400,fontFamily:"var(--fb)"}}>/20</span>
                </div>
              </div>
            );
          })}
        </div>

        {fbCard("💪 Strengths",  result.strengths,   "var(--green)")}
        {fbCard("⚠️ Areas to Improve", result.weaknesses, "var(--gold)")}
        {fbCard("💡 Coaching Tips",    result.suggestions,"var(--blue)")}

        {result.newLevel && (
          <div style={{background:"var(--accent-glow)",border:"1px solid rgba(108,99,255,.3)",
            borderRadius:"var(--rl)",padding:22,marginBottom:14,textAlign:"center"}}>
            <div style={{fontSize:28,marginBottom:8}}>🎉</div>
            <div style={{fontFamily:"var(--fd)",fontSize:18,fontWeight:800,color:"var(--accent2)"}}>{result.newLevel}</div>
            <div style={{fontSize:13,color:"var(--text2)",marginTop:4}}>You now have {result.newXP} XP</div>
          </div>
        )}

        <div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap",marginTop:34}}>
          <button className="btn-outline" onClick={()=>nav("/dashboard")}>← Dashboard</button>
          <button className="btn-primary" onClick={()=>nav("/debate",{state:{topic,topicIcon}})}>Debate Again ⚔️</button>
        </div>
      </div>
    </div>
  );
}
