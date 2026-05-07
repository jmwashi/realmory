/* global React, RM_I, RM_DATA */
const I = window.RM_I;
const D = window.RM_DATA;

// ── DASHBOARD ─────────────────────────────────────────────
function Dashboard({ onScreen, theme }) {
  const F = window.RM_Flair;
  return (
    <div style={{ padding: '28px 32px 48px', maxWidth: 1280, margin: '0 auto', position: 'relative' }}>
      {theme === 'atlas' && (
        <div className="flair-watermark" style={{top: -30, right: -30, color: 'var(--accent)', opacity: 0.07}}>
          <F.CompassRose size={300} />
        </div>
      )}
      {theme === 'cinder' && (
        <div className="flair-watermark" style={{top: 0, right: 0, color: 'var(--accent)', opacity: 0.07}}>
          <F.Sigil size={240} />
        </div>
      )}
      {theme === 'ledger' && (
        <div className="flair-watermark" style={{top: 200, right: 40, color: 'var(--brass)', opacity: 0.07}}>
          <F.DropCapFrame size={120} />
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <div className="eyebrow" style={{marginBottom: 6}}>Friday · 7:30pm</div>
          <h1 className="display" style={{margin: 0, fontSize: 54, lineHeight: 0.98, color: 'var(--ink)', letterSpacing: '-0.02em'}}>
            Welcome back, <em>Game Master</em>.
          </h1>
          {theme === 'ledger' && <div style={{margin:'10px 0', color:'var(--brass)'}}><F.Fleuron width={180} /></div>}
          <p style={{margin: '6px 0 0', color: 'var(--ink-2)', fontSize: 14, fontWeight: 500}}>
            Your party arrives at the Obsidian Spire in <strong style={{color:'var(--accent)'}}>3 days</strong>. Four scenes are still loose.
          </p>
        </div>
        <div style={{display: 'flex', gap: 8}}>
          <button className="btn"><I.Plus size={13} /> New entity</button>
          <button className="btn primary" onClick={() => onScreen?.('cockpit')}><I.Play size={13} /> Run session</button>
        </div>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1.3fr 0.9fr', gap: 16}}>
        {/* Next session */}
        <div className="panel" style={{padding: 20}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14}}>
            <div className="eyebrow">Next session · in 3 days</div>
            <span className="pill brass">Prep · 60%</span>
          </div>
          <h2 className="display" style={{margin: '0 0 4px', fontSize: 28, color:'var(--ink)'}}>Session 12 — Into the Spire</h2>
          <p className={theme==='ledger' ? 'drop-cap' : ''} style={{margin: '0 0 18px', color: 'var(--ink-2)', fontSize: 13.5, lineHeight: 1.65}}>
            The party ascends to confront Vaelith. Four scenes drafted, two need encounter rosters.
            Encounter difficulty trends hard — adjust if Tessa is still concentrating on Polymorph.
          </p>

          <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 18}}>
            <Stat label="Scenes" value="4" sub="2 ready" />
            <Stat label="Encounters" value="2" sub="1 missing CR" />
            <Stat label="Handouts" value="3" sub="all uploaded" tone="ok" />
            <Stat label="NPCs queued" value="7" sub="" />
          </div>

          <div className="eyebrow" style={{marginBottom: 8}}>Scene plan</div>
          <div style={{display: 'grid', gap: 6}}>
            {[
              { t: 'I.   The Black Stair', s: 'Atmosphere · 10–15 min', ready: true },
              { t: 'II.  The Choir\u2019s Welcome', s: 'Encounter · CR 7 · 4 acolytes', ready: true },
              { t: 'III. The Ledger Room', s: 'Investigation · 3 clues', ready: false },
              { t: 'IV.  Vaelith\u2019s Court', s: 'Boss · CR 12 · environmental', ready: false },
            ].map((s, i) => (
              <div key={i} style={{display:'flex', alignItems:'center', gap: 10, padding: '8px 10px',
                                     border: '1px solid var(--line)', borderRadius: 6, background: 'var(--bg-2)'}}>
                <span className="mono" style={{fontSize: 11, color: 'var(--ink-3)', width: 20}}>{String(i+1).padStart(2,'0')}</span>
                <span style={{fontSize: 13.5, fontWeight: 600, flex: 1}}>{s.t}</span>
                <span style={{fontSize: 12, color: 'var(--ink-3)'}}>{s.s}</span>
                <span className={`pill ${s.ready ? '' : 'muted'}`} style={{padding: '1px 7px'}}>
                  {s.ready ? 'Ready' : 'Draft'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{display: 'grid', gap: 16, alignContent: 'start'}}>
          <div className="panel" style={{padding: 18}}>
            <div className="eyebrow" style={{marginBottom: 10}}>Threads in motion</div>
            {[
              { t: 'The Hollow Choir', s: 'Last seen · S11', tone: 'rust', heat: 4 },
              { t: 'Mira\u2019s Lantern', s: 'Charges 3/7', tone: 'brass', heat: 3 },
              { t: 'Brass Concord debt', s: 'Due in 2 sessions', tone: 'slate', heat: 2 },
              { t: 'Kael\u2019s patron', s: 'Dormant', tone: '', heat: 1 },
            ].map((t, i) => (
              <div key={i} style={{display:'flex', alignItems:'center', gap: 10, padding: '8px 0',
                                     borderTop: i ? '1px solid var(--line)' : 'none'}}>
                <span className={`pill ${t.tone}`} style={{width: 8, height: 8, padding: 0, borderRadius: '50%'}}></span>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 13, fontWeight: 600}}>{t.t}</div>
                  <div style={{fontSize: 11.5, color: 'var(--ink-3)'}}>{t.s}</div>
                </div>
                <Heat level={t.heat} />
              </div>
            ))}
          </div>

          <div className="panel" style={{padding: 18}}>
            <div className="eyebrow" style={{marginBottom: 10}}>Recent in canon</div>
            {D.entities.slice(0, 4).map(e => (
              <div key={e.id} style={{display:'flex', alignItems:'center', gap: 10, padding: '7px 0',
                                       borderTop: '1px solid var(--line)', cursor: 'pointer'}}
                   onClick={() => onScreen?.('entity')}>
                <span style={{width:6,height:6,borderRadius:'50%', background:'var(--accent)'}}></span>
                <div style={{flex:1}}>
                  <div style={{fontSize: 12.5, fontWeight: 600}}>{e.title}</div>
                  <div style={{fontSize: 11, color: 'var(--ink-3)'}}>{e.sub}</div>
                </div>
                <span className="mono" style={{fontSize: 10.5, color: 'var(--ink-3)'}}>{e.type}</span>
              </div>
            ))}
          </div>

          <div className="panel" style={{padding: 18}}>
            <div className="eyebrow" style={{marginBottom: 10}}>Party</div>
            <div style={{display:'grid', gap: 8}}>
              {[
                { n: 'Kael Ashbourne', c: 'Paladin · 8', a: 'KA' },
                { n: 'Sera Vex', c: 'Warlock · 8', a: 'SV' },
                { n: 'Bren Ironward', c: 'Fighter · 8', a: 'BI' },
                { n: 'Tessa Quill', c: 'Bard · 7', a: 'TQ' },
              ].map((p, i) => (
                <div key={i} style={{display:'flex', alignItems:'center', gap: 10}}>
                  <div className="avatar" style={{background: 'var(--slate-tint)', color: 'var(--slate)'}}>{p.a}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize: 12.5, fontWeight: 600}}>{p.n}</div>
                    <div style={{fontSize: 11, color: 'var(--ink-3)'}}>{p.c}</div>
                  </div>
                  <span className="chip"><span className="dot" style={{background:'var(--accent)'}}></span>online</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, tone }) {
  return (
    <div style={{padding: '12px 14px', border: '1px solid var(--line)', borderRadius: 6, background: 'var(--bg-2)'}}>
      <div className="eyebrow" style={{marginBottom: 4, fontSize: 9.5}}>{label}</div>
      <div className="mono" style={{fontSize: 22, fontWeight: 600, color: 'var(--ink)', lineHeight: 1}}>{value}</div>
      <div style={{fontSize: 11, color: tone === 'ok' ? 'var(--accent)' : 'var(--ink-3)', marginTop: 4}}>{sub || '\u00a0'}</div>
    </div>
  );
}
function Heat({ level }) {
  return (
    <div style={{display: 'flex', gap: 2}}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{
          width: 4, height: 12, borderRadius: 1,
          background: i <= level ? 'var(--accent)' : 'var(--line-2)'
        }} />
      ))}
    </div>
  );
}

window.RM_Dashboard = Dashboard;
