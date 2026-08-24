import React from 'react';
import Icon from './Icon';

const nav = [
  ['dashboard', 'Overview', 'grid'],
  ['orders', 'Orders', 'package'],
];

export default function Header({ user, view, onNavigate, onLogout }) {
  const isAdmin = user.role === 'admin';
  const initials = user.name?.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase() || 'U';

  return (
    <aside className="sidebar">
      <div className="brand" onClick={() => onNavigate('dashboard')}>
        <div className="brandMark"><Icon name="truck" size={21} /></div>
        <div><strong>FleetFlow</strong><span>Last-mile operations</span></div>
      </div>

      <div className="sideLabel">Workspace</div>
      <nav className="sideNav">
        {nav.map(([key, label, icon]) => (
          <button key={key} className={view === key ? 'active' : ''} onClick={() => onNavigate(key)}>
            <Icon name={icon} /><span>{label}</span>
            {key === 'orders' && <Icon name="chevron" size={15} className="navChevron" />}
          </button>
        ))}
        {user.role === 'customer' && (
          <button className={view === 'new' ? 'active' : ''} onClick={() => onNavigate('new')}>
            <Icon name="plus" /><span>Create order</span>
          </button>
        )}
        {isAdmin && (
          <>
            <div className="sideLabel sideLabelGap">Management</div>
            <button className={view === 'admin' ? 'active' : ''} onClick={() => onNavigate('admin')}>
              <Icon name="settings" /><span>Admin console</span>
            </button>
          </>
        )}
      </nav>

      <div className="sideBottom">
        <div className="statusMini"><span className="pulse" />All systems operational</div>
        <div className="profileMini">
          <div className="avatar">{initials}</div>
          <div className="profileText"><strong>{user.name}</strong><span>{user.role}</span></div>
          <button className="iconButton" title="Sign out" onClick={onLogout}><Icon name="logout" size={17} /></button>
        </div>
      </div>
    </aside>
  );
}
