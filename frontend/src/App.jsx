import React, { useState } from 'react';
import Header from './components/Header';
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

  const renderPage = () => {
    if (view === 'orders') return <Orders user={user} />;
    if (view === 'new' && user.role === 'customer') return <NewOrder onCreated={() => setView('orders')} />;
    if (view === 'admin' && user.role === 'admin') return <Admin />;
    return <Dashboard user={user} />;
  };

  return (
    <div className="app">
      <Header user={user} view={view} onNavigate={setView} onLogout={logout} />
      <main>{renderPage()}</main>
    </div>
  );
}
