import React, { useState } from 'react';
import Header from './components/Header';
import Icon from './components/Icon';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import NewOrder from './pages/NewOrder';
import Admin from './pages/Admin';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [view, setView] = useState('dashboard');

  if (!user) return <Auth onDone={setUser} />;

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const navigate = (next) => setView(next);
  const pageTitle = { dashboard: 'Overview', orders: 'Orders', new: 'Create order', admin: 'Admin console' }[view] || 'Overview';

  const renderPage = () => {
    if (view === 'orders') return <Orders user={user} />;
    if (view === 'new' && user.role === 'customer') return <NewOrder onCreated={() => setView('orders')} />;
    if (view === 'admin' && user.role === 'admin') return <Admin />;
    return <Dashboard user={user} onNavigate={navigate} />;
  };

  return (
    <div className="appShell">
      <Header user={user} view={view} onNavigate={navigate} onLogout={logout} />
      <div className="mainShell">
        <header className="topbar">
          <div><div className="eyebrow">Operations / {user.role}</div><h1>{pageTitle}</h1></div>
          <div className="topbarActions">
            <div className="systemBadge"><span className="pulse" />Live system</div>
            {user.role === 'customer' && view !== 'new' && <button className="primaryButton" onClick={() => navigate('new')}><Icon name="plus" size={17} />New order</button>}
          </div>
        </header>
        <main className="content">{renderPage()}</main>
        <footer className="footer"><span>FleetFlow Logistics</span><span>Secure operations dashboard · v1.0</span></footer>
      </div>
      <button className="mobileMenu" onClick={() => document.body.classList.toggle('mobileNavOpen')} aria-label="Toggle menu"><Icon name="grid" /></button>
    </div>
  );
}
