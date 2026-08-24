import React, { useState } from 'react';
import { login, register } from '../api';
import Icon from '../components/Icon';

const demoAccounts = {
  admin: ['admin@example.com', 'Admin@123'],
  customer: ['customer@example.com', 'Customer@123'],
  agent: ['agent1@example.com', 'Agent@123'],
};

export default function Auth({ onDone }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: 'customer@example.com', password: 'Customer@123', name: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const data = mode === 'login' ? await login({ email: form.email, password: form.password }) : await register(form);
      localStorage.setItem('token', data.access_token); localStorage.setItem('user', JSON.stringify(data.user)); onDone(data.user);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const selectDemo = (email, password) => setForm({ email, password, name: '', phone: '' });

  return (
    <div className="authPage">
      <section className="authVisual">
        <div className="authVisualInner">
          <div className="brand authBrand"><div className="brandMark"><Icon name="truck" size={21} /></div><div><strong>FleetFlow</strong><span>Last-mile operations</span></div></div>
          <div className="authHero">
            <span className="kicker">DELIVERY, IN ONE VIEW</span>
            <h1>Move every parcel<br /><em>with confidence.</em></h1>
            <p>Pricing, assignment and live tracking brought together in one calm operational workspace.</p>
          </div>
          <div className="authMetrics">
            <div><strong>24/7</strong><span>visibility</span></div><div><strong>100%</strong><span>traceable</span></div><div><strong>1</strong><span>workspace</span></div>
          </div>
        </div>
      </section>
      <section className="authPanel">
        <div className="authFormWrap">
          <div className="mobileBrand brand"><div className="brandMark"><Icon name="truck" size={20} /></div><div><strong>FleetFlow</strong><span>Last-mile operations</span></div></div>
          <div className="authHeading"><span className="kicker">WELCOME BACK</span><h2>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h2><p>{mode === 'login' ? 'Use your credentials to continue.' : 'Start managing deliveries in minutes.'}</p></div>
          <div className="authTabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign in</button><button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button></div>
          <form onSubmit={submit} className="authForm">
            {mode === 'register' && <><label>Full name<input required placeholder="Anshika Singh" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Phone<input required placeholder="98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label></>}
            <label>Email<input required type="email" placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label>Password<input required type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
            <button className="primaryButton full" disabled={busy}>{busy ? 'Signing in…' : mode === 'login' ? 'Continue' : 'Create account'}<Icon name="arrow" size={17} /></button>
          </form>
          {mode === 'login' && <div className="demoBox"><div className="demoTitle">Quick demo access</div><div className="demoButtons">{Object.entries(demoAccounts).map(([role, [email, password]]) => <button key={role} onClick={() => selectDemo(email, password)}>{role}<span>{email}</span></button>)}</div></div>}
          {error && <div className="error"><Icon name="alert" size={17} />{error}</div>}
          <p className="authFine">By continuing, you agree to the operational workspace terms.</p>
        </div>
      </section>
    </div>
  );
}
