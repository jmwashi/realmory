/* global React, RM_I */
const { useState } = React;
const I = window.RM_I;

// ── Shell wrapping all screens ────────────────────────────
function AppShell({ theme = 'atlas', screen, onScreen, children, dense = false }) {
  return (
    <div className={`r-root r-${theme}`} style={{ height: '100%', width: '100%' }}>
      <div className="app" data-dense={dense ? '1' : '0'}>
        <Sidebar screen={screen} onScreen={onScreen} theme={theme} />
        <main className="main">
          <Topbar screen={screen} />
          <div className="content">{children}</div>
        </main>
      </div>
    </div>
  );
}

function ThemeSigil({ theme }) {
  const F = window.RM_Flair;
  if (theme === 'atlas') {
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor"
           strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={{color: 'var(--bg)'}}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3 L13 12 L12 13 L11 12 Z" fill="currentColor"/>
        <path d="M12 21 L11 13 L12 12 L13 13 Z" opacity="0.5" fill="currentColor"/>
        <path d="M3 12 L11 11 L12 12 L11 13 Z" opacity="0.7" fill="currentColor"/>
        <path d="M21 12 L13 13 L12 12 L13 11 Z" opacity="0.7" fill="currentColor"/>
      </svg>
    );
  }
  if (theme === 'ledger') {
    return <span style={{fontFamily:'Instrument Serif, serif', fontSize: 18, color:'#fef3d8', fontStyle:'italic'}}>R</span>;
  }
  // cinder
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{color:'var(--bg)'}}>
      <circle cx="12" cy="12" r="9" opacity="0.5"/>
      <path d="M8 16 L12 6 L16 16 Z" fill="currentColor"/>
      <circle cx="12" cy="13" r="1.5" fill="var(--accent)" stroke="none"/>
    </svg>
  );
}

function Sidebar({ screen, onScreen, theme }) {
  const items = [
    { id: 'dashboard', label: 'Home', icon: I.Home },
    { id: 'library',   label: 'Library', icon: I.Book, count: 142 },
    { id: 'cockpit',   label: 'Run session', icon: I.Sword, accent: true },
  ];
  const lib = [
    { id: 'ent-character', label: 'Characters', icon: I.Users, count: 38 },
    { id: 'ent-location',  label: 'Locations',  icon: I.Map,   count: 22 },
    { id: 'ent-faction',   label: 'Factions',   icon: I.Flag,  count: 9  },
    { id: 'ent-item',      label: 'Items',      icon: I.Sparkle, count: 31 },
    { id: 'ent-lore',      label: 'Lore',       icon: I.Scroll, count: 18 },
    { id: 'ent-note',      label: 'Notes',      icon: I.Note,  count: 24 },
  ];
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><ThemeSigil theme={theme} /></div>
        <span className="brand-name">Realmory</span>
        <span className="brand-sub">Pro</span>
      </div>

      <div className="campaign-switch">
        <span className="label">Campaign</span>
        <span className="name">
          <span>The Sundering Choir</span>
          <I.ChevDown size={13} className="chev" />
        </span>
      </div>

      <nav className="nav">
        {items.map(it => (
          <div key={it.id} className={`nav-item ${screen === it.id ? 'active' : ''}`}
               onClick={() => onScreen?.(it.id)}>
            <it.icon className="ic" />
            <span>{it.label}</span>
            {it.count != null && <span className="count">{it.count}</span>}
            {it.accent && <span className="pill" style={{marginLeft: 'auto', padding: '1px 6px', fontSize: 9}}>LIVE</span>}
          </div>
        ))}
        <div className="nav-section">Library</div>
        {lib.map(it => (
          <div key={it.id} className={`nav-item ${screen === it.id ? 'active' : ''}`}
               onClick={() => onScreen?.(it.id === 'ent-character' ? 'library' : 'library')}>
            <it.icon className="ic" />
            <span>{it.label}</span>
            <span className="count">{it.count}</span>
          </div>
        ))}
        <div className="nav-section">Sessions</div>
        <div className="nav-item"><I.Clock className="ic" /><span>Upcoming</span><span className="count">1</span></div>
        <div className="nav-item"><I.Inbox className="ic" /><span>Past</span><span className="count">11</span></div>
      </nav>

      <div className="sidebar-footer">
        <div className="avatar">JM</div>
        <div className="who">J. Marrow<small>Owner · Pro</small></div>
        <div style={{marginLeft: 'auto', color: 'var(--ink-3)'}}><I.Settings size={14} /></div>
      </div>
    </aside>
  );
}

function Topbar({ screen }) {
  const map = {
    dashboard: ['Home'],
    library:   ['Library'],
    entity:    ['Library', 'Characters', 'Vaelith Nightwhisper'],
    cockpit:   ['Run session', 'Session 12 · Into the Spire'],
  };
  const crumbs = map[screen] || ['Home'];
  return (
    <div className="topbar">
      <div className="crumbs">
        <span>The Sundering Choir</span>
        {crumbs.map((c, i) => (
          <React.Fragment key={i}>
            <span className="sep">/</span>
            <span className={i === crumbs.length - 1 ? 'here' : ''}>{c}</span>
          </React.Fragment>
        ))}
      </div>
      <div className="search">
        <I.Search size={13} />
        <span>Search the realm — characters, places, [[wiki links]]…</span>
        <span className="kbd">⌘K</span>
      </div>
      <button className="topbar-act" title="Roll dice"><I.Dice size={14} /></button>
      <button className="topbar-act" title="Notifications"><I.Bell size={14} /></button>
    </div>
  );
}

window.RM_AppShell = AppShell;
