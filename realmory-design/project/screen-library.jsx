/* global React, RM_I, RM_DATA */
const { useState: useStateL } = React;
const II = window.RM_I;
const DD = window.RM_DATA;

const TYPE_META = {
  character: { label: 'Character', icon: II.Users, tone: 'brass' },
  location:  { label: 'Location',  icon: II.Map,   tone: 'slate' },
  item:      { label: 'Item',      icon: II.Sparkle, tone: '' },
  faction:   { label: 'Faction',   icon: II.Flag,  tone: 'rust' },
  lore:      { label: 'Lore',      icon: II.Scroll, tone: 'brass' },
  note:      { label: 'Note',      icon: II.Note,  tone: 'slate' },
};

function Library({ onScreen, theme }) {
  const F = window.RM_Flair;
  const [filter, setFilter] = useStateL('all');
  const [view, setView] = useStateL('grid');
  const types = ['all', 'character', 'location', 'item', 'faction', 'lore'];
  const items = filter === 'all' ? DD.entities : DD.entities.filter(e => e.type === filter);

  return (
    <div style={{ padding: '24px 32px 48px', maxWidth: 1280, margin: '0 auto', position:'relative' }}>
      {theme === 'atlas' && (
        <div className="flair-watermark" style={{top: 100, right: -40, color: 'var(--accent)', opacity: 0.07}}>
          <F.CompassRose size={280} />
        </div>
      )}
      {theme === 'cinder' && (
        <div className="flair-watermark" style={{top: 80, right: 40, color: 'var(--accent)', opacity: 0.07}}>
          <F.Sigil size={220} />
        </div>
      )}
      {theme === 'ledger' && (
        <div className="flair-watermark" style={{top: 120, right: 80, color: 'var(--brass)', opacity: 0.06}}>
          <F.DropCapFrame size={110} />
        </div>
      )}
      <div style={{display:'flex', alignItems:'baseline', justifyContent:'space-between', marginBottom: 20}}>
        <div>
          <h1 className="display" style={{margin: 0, fontSize: 46, lineHeight: 1.02, color:'var(--ink)', letterSpacing:'-0.015em'}}>
            The <em>Library</em>
          </h1>
          {theme === 'ledger' && <div style={{margin:'8px 0 4px', color:'var(--brass)'}}><F.Fleuron width={140} /></div>}
          <p style={{margin:'4px 0 0', color:'var(--ink-2)', fontSize:13.5}}>
            142 entries · linked, tagged, and ready to recall.
          </p>
        </div>
        <div style={{display:'flex', gap: 8}}>
          <button className="btn"><II.Filter size={13}/> Filters</button>
          <button className="btn primary"><II.Plus size={13}/> New entry</button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="panel" style={{padding: '10px 12px', marginBottom: 16, display:'flex', alignItems:'center', gap: 10}}>
        <div style={{display:'flex', gap: 4, padding: 3, border:'1px solid var(--line)', borderRadius: 7, background:'var(--bg-2)'}}>
          {types.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className="btn ghost sm"
              style={{
                background: filter===t ? 'var(--panel)' : 'transparent',
                borderColor: filter===t ? 'var(--line-2)' : 'transparent',
                color: filter===t ? 'var(--ink)' : 'var(--ink-2)',
                textTransform: 'capitalize', height: 24, padding: '0 10px', fontSize: 11.5
              }}>
              {t === 'all' ? 'All' : TYPE_META[t].label + 's'}
              <span className="mono" style={{marginLeft: 6, color: 'var(--ink-3)', fontSize: 10.5}}>
                {t==='all' ? DD.entities.length : DD.entities.filter(e=>e.type===t).length}
              </span>
            </button>
          ))}
        </div>
        <div style={{flex: 1}} />
        <span className="chip"><II.Tag size={11}/> arc-2</span>
        <span className="chip"><II.Tag size={11}/> antagonist</span>
        <button className="btn ghost sm"><II.Plus size={11}/> tag</button>
        <div style={{width: 1, height: 18, background:'var(--line)'}}/>
        <button className="btn ghost sm" onClick={()=>setView('grid')} style={{background: view==='grid' ? 'var(--panel-2)':''}}><II.Grid size={13}/></button>
        <button className="btn ghost sm" onClick={()=>setView('list')} style={{background: view==='list' ? 'var(--panel-2)':''}}><II.List size={13}/></button>
      </div>

      {view === 'grid' ? (
        <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap: 12}}>
          {items.map(e => <EntityCard key={e.id} e={e} onClick={() => onScreen?.('entity')} />)}
        </div>
      ) : (
        <div className="panel" style={{padding: 0, overflow:'hidden'}}>
          <div style={{display:'grid', gridTemplateColumns:'1.6fr 1fr 0.6fr 1fr 0.4fr', padding:'10px 14px', borderBottom:'1px solid var(--line)', background:'var(--bg-2)'}}>
            {['Name','Type','Tags','Updated',''].map((h,i) => (
              <div key={i} className="eyebrow" style={{fontSize: 10}}>{h}</div>
            ))}
          </div>
          {items.map((e,i) => (
            <div key={e.id} onClick={()=>onScreen?.('entity')}
                 style={{display:'grid', gridTemplateColumns:'1.6fr 1fr 0.6fr 1fr 0.4fr',
                         padding:'10px 14px', borderBottom: i===items.length-1?'none':'1px solid var(--line)',
                         alignItems:'center', cursor:'pointer'}}>
              <div style={{fontWeight: 600, fontSize: 13.5}}>{e.title}<div style={{fontSize:11.5,color:'var(--ink-3)',fontWeight:500}}>{e.sub}</div></div>
              <div><span className={`pill ${TYPE_META[e.type].tone}`}>{TYPE_META[e.type].label}</span></div>
              <div className="mono" style={{fontSize: 11, color:'var(--ink-3)'}}>{e.tags.length}</div>
              <div style={{fontSize: 11.5, color: 'var(--ink-3)'}}>2 days ago</div>
              <div style={{justifySelf:'end', color:'var(--ink-3)'}}><II.ChevR size={14}/></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EntityCard({ e, onClick }) {
  const meta = TYPE_META[e.type];
  return (
    <div onClick={onClick} className="panel" style={{
      padding: 16, cursor: 'pointer', display:'grid', gap: 10,
      gridTemplateRows: 'auto auto 1fr auto'
    }}>
      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
        <span className={`pill ${meta.tone}`}><meta.icon size={10}/> {meta.label}</span>
        <button style={{border:0, background:'transparent', color:'var(--ink-3)', cursor:'pointer'}}><II.More size={14}/></button>
      </div>
      <div>
        <div style={{fontSize: 16, fontWeight: 600, letterSpacing:'-0.01em'}}>{e.title}</div>
        <div style={{fontSize: 12, color:'var(--ink-3)', marginTop: 2}}>{e.sub}</div>
      </div>
      <p style={{margin:0, color:'var(--ink-2)', fontSize: 12.5, lineHeight: 1.55,
                 display:'-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient:'vertical', overflow:'hidden'}}>
        {e.summary}
      </p>
      <div style={{display:'flex', flexWrap:'wrap', gap: 5}}>
        {e.tags.slice(0, 3).map(t => (
          <span key={t} className="chip" style={{padding: '1px 6px', fontSize: 10.5}}>#{t}</span>
        ))}
        {e.hp && <span className="chip" style={{padding:'1px 6px', fontSize:10.5, color:'var(--rust)'}}>
          <II.Heart size={10}/> <span className="mono">{e.hp.cur}/{e.hp.max}</span>
        </span>}
      </div>
    </div>
  );
}

window.RM_Library = Library;
