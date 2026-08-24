import React from 'react';

export default function Header({ user, view, onNavigate, onLogout }) {
  return (
    <header>
      <div>
        <b>Last-Mile Delivery Tracker</b>
        <span className="muted"> Logistics control center</span>
      </div>
      <nav>
        <button className={view === 'dashboard' ? 'active' : ''} onClick={() => onNavigate('dashboard')}>Dashboard</button>
        <button className={view === 'orders' ? 'active' : ''} onClick={() => onNavigate('orders')}>Orders</button>
        {user.role === 'customer' && <button className={view === 'new' ? 'active' : ''} onClick={() => onNavigate('new')}>New Order</button>}
        {user.role === 'admin' && <button className={view === 'admin' ? 'active' : ''} onClick={() => onNavigate('admin')}>Admin</button>}
        <button className="ghost" onClick={onLogout}>Logout</button>
      </nav>
    </header>
  );
}
