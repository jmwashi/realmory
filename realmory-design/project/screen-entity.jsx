/* global React, RM_I, RM_DATA */
const III = window.RM_I;
const DDD = window.RM_DATA;

function EntityDetail({ onScreen, theme }) {
  const e = DDD.entities[0]; // Vaelith
  const F = window.RM_Flair;
  return (
    <div style={{ padding: '24px 32px 48px', maxWidth: 1280, margin: '0 auto', position:'relative' }}>
      {theme === 'cinder' && (
        <div className="flair-watermark" style={{top: 100, right: 40, color:'var(--accent)', opacity: 0.05}}>
          <F.Sigil size={180} />
        </div>
      )}
      <div style={{display:'grid', gridTemplateColumns: '1fr 320px', gap: 20}}>
        <div>
          {/* Header */}
          <div className="panel" style={{padding: 0, overflow: 'hidden', marginBottom: 16}}>
            <div style={{display: 'grid', gridTemplateColumns: '180px 1fr', gap: 0}}>
              <div className="img-slot" style={{height: 180, borderRadius: 0, borderTop: 0, borderLeft: 0, borderBottom: 0}}>
                portrait
              </div>
              <div style={{padding: '20px 22px'}}>
                <div style={{display:'flex', gap: 8, marginBottom: 10}}>
                  <span className="pill brass"><III.Users size={10}/> Character</span>
                  <span className="pill rust"><III.Skull size={10}/> Antagonist</span>
                  <span className="pill muted">Arc 2</span>
                  <span style={{flex:1}}/>
                  <button className="btn sm ghost"><III.Eye size={12}/> Reveal…</button>
                  <button className="btn sm"><III.More size={13}/></button>
                </div>
                <h1 className="display" style={{margin:0, fontSize: 38, lineHeight: 1.02}}>
                  Vaelith <em>Nightwhisper</em>
                </h1>
                {theme === 'ledger' && <div style={{margin:'6px 0 0', color:'var(--brass)'}}><F.Fleuron width={160} /></div>}
                <p style={{margin: '4px 0 0', color:'var(--ink-2)', fontSize: 13.5}}>
                  Drow archmage · Matron-deposed · Keeper of the <a style={{color:'var(--accent)', textDecoration:'underline', textDecorationColor:'var(--line-2)'}}>Ledger of Soul-Debts</a>
                </p>
                <div style={{display:'flex', gap: 14, marginTop: 14}}>
                  <Vital label="HP" value="84/96" tone="rust" />
                  <Vital label="AC" value="17" />
                  <Vital label="INIT" value="+3" />
                  <Vital label="CR" value="12" tone="brass" />
                  <Vital label="ATTITUDE" value="Hostile" tone="rust" />
                </div>
              </div>
            </div>
          </div>

          {/* Field sheet */}
          <div className="panel" style={{padding: 22, marginBottom: 16}}>
            <div className="eyebrow" style={{marginBottom: 14}}>Run-state · Statblock</div>
            <div style={{display:'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10}}>
              {[
                {l:'STR', v:10, m:'+0'},{l:'DEX', v:16, m:'+3'},{l:'CON', v:14, m:'+2'},
                {l:'INT', v:20, m:'+5'},{l:'WIS', v:15, m:'+2'},{l:'CHA', v:18, m:'+4'},
              ].map(s => (
                <div key={s.l} style={{padding: '10px 8px', border:'1px solid var(--line)', borderRadius: 6, textAlign:'center', background:'var(--bg-2)'}}>
                  <div className="eyebrow" style={{fontSize:9.5, marginBottom: 2}}>{s.l}</div>
                  <div className="mono" style={{fontSize: 18, fontWeight: 600}}>{s.v}</div>
                  <div className="mono" style={{fontSize: 11, color:'var(--ink-3)'}}>{s.m}</div>
                </div>
              ))}
            </div>
            <div style={{display:'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginTop: 16}}>
              <Field label="Speed" v="30 ft" />
              <Field label="Senses" v="Darkvision 120 ft, passive 17" />
              <Field label="Languages" v="Common, Elvish, Undercommon, Abyssal" />
              <Field label="Saves" v="INT +9, WIS +6" />
            </div>
          </div>

          {/* Lore body */}
          <div className="panel" style={{padding: 24, marginBottom: 16}}>
            <div className="eyebrow" style={{marginBottom: 12}}>Description</div>
            <div style={{fontSize: 14, lineHeight: 1.7, color:'var(--ink)'}}>
              <p className={theme==='ledger' ? 'drop-cap' : ''} style={{marginTop: 0}}>Once a matron mother of <Wiki>House Vexil</Wiki>, Vaelith abandoned the surface
              cult after the <Wiki>Sundering of Vael</Wiki>. She has spent two centuries cataloguing
              the unfulfilled oaths of mortals — a ledger of debts owed to the dark.</p>
              <p>She is <strong>not</strong> a paid agent of the <Wiki>Hollow Choir</Wiki>; she trades
              with them. The party may bargain. They may not win.</p>
              <div style={{padding:'12px 14px', borderLeft:'2px solid var(--brass)', background:'var(--brass-tint)',
                            color:'var(--ink)', fontStyle:'italic', fontSize: 13.5, margin: '14px 0', borderRadius: '0 6px 6px 0'}}>
                <div className="eyebrow" style={{color:'var(--brass)', fontSize:9.5, fontStyle:'normal', marginBottom: 4}}>DM-only</div>
                If reduced below 30 HP, Vaelith opens a portal to her sanctum and offers a name in trade.
                Track the bargain in <Wiki>Session 12 scratchpad</Wiki>.
              </div>
            </div>
          </div>
        </div>

        {/* Right rail */}
        <div style={{display:'grid', gap: 16, alignContent:'start'}}>
          <div className="panel" style={{padding: 16}}>
            <div className="eyebrow" style={{marginBottom: 10}}>Visibility</div>
            <div style={{display:'flex', alignItems:'center', gap: 8, padding:'8px 10px', border:'1px solid var(--line)', borderRadius: 6, background: 'var(--bg-2)'}}>
              <III.EyeOff size={13} />
              <span style={{fontSize: 12.5, fontWeight: 600}}>DM-only</span>
              <span style={{flex:1}}/>
              <span className="mono" style={{fontSize: 11, color:'var(--ink-3)'}}>3 fields revealed</span>
            </div>
            <p style={{margin:'8px 0 0', fontSize: 11.5, color:'var(--ink-3)', lineHeight: 1.5}}>
              Players see only: portrait, name, "Drow archmage."
            </p>
          </div>

          <div className="panel" style={{padding: 16}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 10}}>
              <span className="eyebrow">Linked</span>
              <span className="mono" style={{fontSize: 11, color:'var(--ink-3)'}}>14</span>
            </div>
            {[
              { t: 'Obsidian Spire', s: 'Location · current', tone: 'slate' },
              { t: 'Ledger of Soul-Debts', s: 'Item · attuned' },
              { t: 'House Vexil', s: 'Faction · former' },
              { t: 'The Hollow Choir', s: 'Faction · trading partner', tone: 'rust' },
              { t: 'Sundering of Vael', s: 'Lore · 843 BR' },
            ].map((l, i) => (
              <div key={i} onClick={() => onScreen?.('entity')}
                   style={{display:'flex', alignItems:'center', gap: 8, padding:'8px 0',
                            borderTop: i ? '1px solid var(--line)' : 'none', cursor:'pointer'}}>
                <III.Link size={11} style={{color:'var(--ink-3)'}}/>
                <div style={{flex:1}}>
                  <div style={{fontSize: 12.5, fontWeight: 600}}>{l.t}</div>
                  <div style={{fontSize: 11, color:'var(--ink-3)'}}>{l.s}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="panel" style={{padding: 16}}>
            <div className="eyebrow" style={{marginBottom: 10}}>Backlinks</div>
            {[
              { t: 'Session 11 — recap', s: 'mentioned in scene IV' },
              { t: 'The Black Stair', s: 'mentions her name' },
              { t: 'Mira\u2019s Choice', s: 'recorded vision' },
            ].map((l, i) => (
              <div key={i} style={{padding:'7px 0', borderTop: i?'1px solid var(--line)':'none'}}>
                <div style={{fontSize: 12.5, fontWeight: 600}}>{l.t}</div>
                <div style={{fontSize: 11, color:'var(--ink-3)', fontStyle:'italic'}}>{l.s}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Vital({ label, value, tone }) {
  return (
    <div>
      <div className="eyebrow" style={{fontSize:9.5, marginBottom: 2}}>{label}</div>
      <div className="mono" style={{fontSize: 16, fontWeight: 600,
                                       color: tone==='rust'?'var(--rust)':tone==='brass'?'var(--brass)':'var(--ink)'}}>
        {value}
      </div>
    </div>
  );
}
function Field({label, v}) {
  return (
    <div>
      <div className="eyebrow" style={{fontSize:9.5, marginBottom: 4}}>{label}</div>
      <div style={{fontSize: 13, color:'var(--ink)'}}>{v}</div>
    </div>
  );
}
function Wiki({ children }) {
  return <a style={{color:'var(--accent)', textDecorationLine:'underline', textDecorationColor:'var(--line-2)', textUnderlineOffset:2, cursor:'pointer'}}>{children}</a>;
}

window.RM_EntityDetail = EntityDetail;
