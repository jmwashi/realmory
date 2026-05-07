/* global React, RM_I, RM_DATA */
const { useState: useStateC } = React;
const IIII = window.RM_I;
const DDDD = window.RM_DATA;

function Cockpit({ onScreen, theme }) {
  const FF = window.RM_Flair;
  const [round, setRound] = useStateC(3);
  const [turnIdx, setTurnIdx] = useStateC(1);
  const [hpEdits, setHpEdits] = useStateC({});
  const order = DDDD.initiative;

  const cur = order[turnIdx];
  const next = order[(turnIdx + 1) % order.length];

  const adjust = (name, delta) => {
    setHpEdits(prev => ({ ...prev, [name]: (prev[name] || 0) + delta }));
  };

  return (
    <div style={{display:'grid', gridTemplateColumns: '300px 1fr 340px', height: '100%', minHeight: 0}}>
      {/* Left: initiative */}
      <div style={{borderRight:'1px solid var(--line)', display:'flex', flexDirection:'column', minHeight:0, background:'var(--bg-2)'}}>
        <div style={{padding:'14px 16px 10px', borderBottom:'1px solid var(--line)', display:'flex', alignItems:'center', gap: 10}}>
          <div>
            <div className="eyebrow" style={{marginBottom: 2}}>Initiative</div>
            <div style={{fontSize: 13.5, fontWeight: 600}}>Round <span className="mono" style={{color:'var(--accent)'}}>{round}</span> · Turn {turnIdx+1}/{order.length}</div>
          </div>
          <span style={{flex:1}}/>
          <button className="btn ghost sm" onClick={()=>setRound(r=>r+1)}><IIII.Plus size={11}/></button>
        </div>
        <div style={{flex: 1, overflowY: 'auto', padding: 8}}>
          {order.map((c, i) => {
            const adj = hpEdits[c.name] || 0;
            const hp = Math.max(0, c.hp + adj);
            const pct = (hp / c.max) * 100;
            const tone = pct < 25 ? 'rust' : pct < 50 ? 'brass' : 'accent';
            const active = i === turnIdx;
            const upNext = i === (turnIdx+1) % order.length;
            return (
              <div key={i} onClick={()=>setTurnIdx(i)}
                   style={{
                     padding: '10px 12px', borderRadius: 7, cursor:'pointer',
                     marginBottom: 4, position:'relative',
                     background: active ? 'var(--panel-2)' : 'transparent',
                     border: '1px solid', borderColor: active ? 'var(--accent)' : 'transparent',
                     boxShadow: active ? '0 0 0 1px var(--accent-tint)' : 'none',
                   }}>
                {active && <div style={{position:'absolute', left:-1, top: 8, bottom: 8, width: 3, borderRadius: 2, background:'var(--accent)'}}/>}
                <div style={{display:'flex', alignItems:'center', gap: 8, marginBottom: 6}}>
                  <span className="mono" style={{fontSize: 14, fontWeight: 700,
                                                  color: active ? 'var(--accent)' : 'var(--ink-2)',
                                                  width: 20}}>{c.init}</span>
                  <span style={{flex: 1, fontSize: 13, fontWeight: 600,
                                color: c.pc ? 'var(--ink)' : 'var(--ink)'}}>
                    {c.pc && <span style={{color:'var(--slate)', marginRight: 4}}>◆</span>}
                    {c.name}
                  </span>
                  {upNext && <span className="pill muted" style={{fontSize: 9, padding:'1px 5px'}}>NEXT</span>}
                </div>
                <div style={{display:'flex', alignItems:'center', gap: 8, fontSize: 11.5}}>
                  <span className="mono" style={{color: `var(--${tone})`, fontWeight: 600, minWidth: 56}}>
                    {hp}<span style={{color:'var(--ink-4)'}}>/{c.max}</span>
                  </span>
                  <div style={{flex:1, height: 4, background:'var(--line)', borderRadius: 2, overflow:'hidden'}}>
                    <div style={{height:'100%', width:`${pct}%`, background:`var(--${tone})`}}/>
                  </div>
                  <span className="mono" style={{color:'var(--ink-3)', fontSize:10.5}}>AC {c.ac}</span>
                </div>
                {c.status && c.status.length > 0 && (
                  <div style={{display:'flex', flexWrap:'wrap', gap: 3, marginTop: 6}}>
                    {c.status.map(s => <span key={s} className="chip" style={{padding:'1px 5px', fontSize:9.5}}>{s}</span>)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{borderTop:'1px solid var(--line)', padding:10, display:'flex', gap: 6}}>
          <button className="btn sm" style={{flex:1}}><IIII.ChevL size={12}/> Prev</button>
          <button className="btn primary sm" style={{flex:2}} onClick={()=>setTurnIdx((turnIdx+1) % order.length)}>
            End turn <IIII.ChevR size={12}/>
          </button>
        </div>
      </div>

      {/* Middle: scene + scratchpad */}
      <div style={{display:'flex', flexDirection:'column', minHeight: 0, overflowY:'auto'}}>
        <div style={{padding: '20px 24px 8px'}}>
          <div style={{display:'flex', alignItems:'center', gap: 10, marginBottom: 8}}>
            <span className="pill"><IIII.Bolt size={10}/> SCENE IV · LIVE</span>
            <span className="eyebrow">Vaelith's Court · CR 12</span>
            <span style={{flex:1}}/>
            <button className="btn ghost sm"><IIII.Eye size={12}/> Reveal to players</button>
          </div>
          <h1 className="display" style={{margin:0, fontSize: 34, lineHeight: 1.05}}>The Court of <em>Soul-Debts</em></h1>
          {theme === 'ledger' && <div style={{margin:'8px 0 0', color:'var(--brass)'}}><FF.Fleuron width={180} /></div>}
        </div>

        {/* Now & next */}
        <div style={{padding: '8px 24px 20px', display:'grid', gridTemplateColumns:'1fr 1fr', gap: 12}}>
          <div className="panel" style={{padding: 14, borderColor:'var(--accent)'}}>
            <div className="eyebrow" style={{color:'var(--accent)', marginBottom: 6}}>Now acting</div>
            <div style={{fontSize: 17, fontWeight: 600}}>{cur.name}</div>
            <div style={{fontSize: 12, color:'var(--ink-2)', marginTop: 4}}>
              {cur.pc ? 'Player turn — wait for declaration.' : 'NPC — see tactics below.'}
            </div>
          </div>
          <div className="panel" style={{padding: 14}}>
            <div className="eyebrow" style={{marginBottom: 6}}>Up next</div>
            <div style={{fontSize: 15, fontWeight: 600}}>{next.name}</div>
            <div style={{fontSize: 12, color:'var(--ink-3)', marginTop: 4}}>Init {next.init} · AC {next.ac}</div>
          </div>
        </div>

        {/* Boxed text */}
        <div style={{padding:'0 24px 16px'}}>
          <div className="panel" style={{padding: 18, background:'var(--bg-2)'}}>
            <div className="eyebrow" style={{marginBottom: 8}}>Boxed text · read aloud</div>
            <p style={{margin:0, fontSize: 14, lineHeight: 1.7, color:'var(--ink)', fontStyle:'italic'}}>
              "The chamber is a hollow of polished obsidian. Every footfall returns as a chord.
              At the far end, a woman in dark silk sets down a quill. She does not look up.
              <span style={{color:'var(--brass)'}}>"You are late by three years and one debt,"</span> she says."
            </p>
          </div>
        </div>

        {/* Tactics */}
        <div style={{padding: '0 24px 16px'}}>
          <div className="panel" style={{padding: 18}}>
            <div className="eyebrow" style={{marginBottom: 10}}>Vaelith — tactics</div>
            <div style={{display:'grid', gap: 6, fontSize: 13, lineHeight: 1.55}}>
              {[
                ['R1', 'Open with Counterspell readied. Speak first — offer the bargain.'],
                ['R2', 'Wall of Force to split party. Target Sera (lowest WIS save).'],
                ['R3', 'If bloodied (≤48 HP), open the sanctum portal. Offer Mira\u2019s name.'],
                ['END', 'Will not pursue beyond the Court. Keeps the Ledger.'],
              ].map(([k,v]) => (
                <div key={k} style={{display:'grid', gridTemplateColumns:'40px 1fr', gap: 10, padding:'6px 0', borderTop: '1px solid var(--line)'}}>
                  <span className="mono" style={{fontSize: 11, color:'var(--brass)', fontWeight: 700}}>{k}</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scratchpad */}
        <div style={{padding:'0 24px 24px'}}>
          <div className="panel" style={{padding: 16}}>
            <div style={{display:'flex', alignItems:'center', gap: 8, marginBottom: 10}}>
              <span className="eyebrow">Scratchpad</span>
              <span style={{flex:1}}/>
              <button className="btn ghost sm"><IIII.Plus size={11}/> note</button>
            </div>
            <div style={{display:'grid', gap: 6, fontSize: 12.5, lineHeight: 1.55, color:'var(--ink-2)'}}>
              <div>· Sera failed insight — believes Vaelith is genuine.</div>
              <div>· Bren picked up the iron quill. Worth tracking.</div>
              <div>· Party traded 1 memory of Mira at the door. Charge spent: <span className="mono" style={{color:'var(--brass)'}}>3/7</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: dice + reference */}
      <div style={{borderLeft:'1px solid var(--line)', display:'flex', flexDirection:'column', minHeight: 0, background:'var(--bg-2)'}}>
        <div style={{padding:'14px 16px', borderBottom:'1px solid var(--line)', display:'flex', alignItems:'center', gap: 8}}>
          <IIII.Dice size={14}/>
          <span className="eyebrow">Roller</span>
          <span style={{flex:1}}/>
          <span className="mono" style={{fontSize:11, color:'var(--ink-3)'}}>history</span>
        </div>
        <div style={{padding: 14}}>
          <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 6, marginBottom: 12}}>
            {['d4','d6','d8','d10','d12','d20','d100','+'].map(d=>(
              <button key={d} className="btn sm mono" style={{justifyContent:'center'}}>{d}</button>
            ))}
          </div>
          <div className="panel" style={{padding: 14, background:'var(--panel)', textAlign:'center', marginBottom: 10, position:'relative', overflow:'hidden'}}>
            {theme === 'atlas' && <div style={{position:'absolute', top: 4, right: 4, color:'var(--accent)', opacity: 0.5}}><FF.CornerBracket size={14} rot={90}/></div>}
            <div className="eyebrow" style={{marginBottom: 4, justifyContent:'center'}}>Last roll · 1d20+9</div>
            <div className={`mono ${theme==='cinder' ? 'flicker' : ''}`} style={{fontSize: 44, color:'var(--accent)', fontWeight:600, lineHeight: 1, fontFamily: theme==='ledger' ? 'Instrument Serif, serif' : undefined}}>27</div>
            <div className="mono" style={{fontSize: 11, color:'var(--ink-3)', marginTop: 4}}>(18) + 9 · INT save vs Counterspell</div>
          </div>
          <div style={{display:'grid', gap: 4, fontSize: 11.5, color:'var(--ink-3)'}}>
            <Roll r="14" f="Sera · WIS save" />
            <Roll r="22" f="Bren · attack" />
            <Roll r="9"  f="Choir Acolyte · stealth" />
          </div>
        </div>

        <div style={{borderTop:'1px solid var(--line)', padding: '14px 16px 10px', display:'flex', alignItems:'center', gap: 8}}>
          <IIII.Anchor size={13}/>
          <span className="eyebrow">Pinned</span>
        </div>
        <div style={{padding: '0 12px 14px', display:'grid', gap: 6, overflowY:'auto'}}>
          {[
            { t: 'Vaelith Nightwhisper', s: 'character · current encounter' },
            { t: 'Counterspell', s: 'rule · 3rd · reaction' },
            { t: 'Wall of Force', s: 'rule · 5th · concentration' },
            { t: 'Ledger of Soul-Debts', s: 'item · plot' },
            { t: 'Obsidian Spire — Floor 7', s: 'location · current' },
          ].map((p,i) => (
            <div key={i} className="panel" style={{padding: '8px 10px', cursor:'pointer'}}>
              <div style={{fontSize: 12.5, fontWeight: 600}}>{p.t}</div>
              <div style={{fontSize: 11, color:'var(--ink-3)'}}>{p.s}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Roll({r, f}) {
  return (
    <div style={{display:'flex', alignItems:'center', gap: 8, padding:'6px 0', borderTop: '1px solid var(--line)'}}>
      <span className="mono" style={{fontSize: 13, fontWeight:700, color:'var(--ink)', width: 28}}>{r}</span>
      <span style={{fontSize: 11.5}}>{f}</span>
    </div>
  );
}

window.RM_Cockpit = Cockpit;
