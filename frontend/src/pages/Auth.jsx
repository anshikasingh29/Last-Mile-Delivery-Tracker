import React, { useState } from 'react';
import { login, register } from '../api';

const demoAccounts = {
  admin: ['admin@example.com', 'Admin@123'],
  customer: ['customer@example.com', 'Customer@123'],
  agent: ['agent1@example.com', 'Agent@123'],
};

export default function Auth({ onDone }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: 'customer@example.com', password: 'Customer@123', name: '', phone: '' });
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    try {
      const data = mode === 'login'
        ? await login({ email: form.email, password: form.password })
        : await register(form);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onDone(data.user);
    } catch (err) {
      setError(err.message);
    }
  };

  const selectDemo = (email, password) => setForm({ email, password, name: '', phone: '' });

  return (
    <div className="auth">
      <div className="card authcard">
        <h1>Delivery Tracker</h1>
        <p className="muted">Customer, agent and admin workflow in one application.</p>
        <div className="tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
        </div>
        <form onSubmit={submit}>
          {mode === 'register' && <>
            <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </>}
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="primary">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        {mode === 'login' && (
          <div className="demo">
            <b>Demo logins</b>
            {Object.entries(demoAccounts).map(([role, [email, password]]) => (
              <button key={role} onClick={() => selectDemo(email, password)}>{role}</button>
            ))}
          </div>
        )}
        {error && <div className="error">{error}</div>}
      </div>
    </div>
  );
}
