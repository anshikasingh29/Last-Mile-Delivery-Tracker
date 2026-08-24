import React, { useEffect, useState } from 'react';
import { api, orders } from '../api';
import StatCard from '../components/StatCard';
import Workflow from '../components/Workflow';

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = user.role === 'admin' ? await api('/admin/stats') : await orders();
        if (active) setData(result);
      } catch {
        if (active) setData(user.role === 'admin' ? {} : []);
      }
    })();
    return () => { active = false; };
  }, [user.role]);

  const total = user.role === 'admin' ? data?.total_orders ?? '—' : data?.length ?? '—';

  return (
    <section>
      <div className="hero">
        <div>
          <span className="pill">{user.role.toUpperCase()}</span>
          <h2>Welcome, {user.name}</h2>
          <p>Track delivery performance and keep every order moving.</p>
        </div>
        <div className="heroStat">{total}<small>{user.role === 'admin' ? 'total orders' : 'your orders'}</small></div>
      </div>
      {user.role === 'admin' && (
        <div className="grid">
          {Object.entries(data?.by_status || {}).map(([status, count]) => (
            <StatCard key={status} label={status.replaceAll('_', ' ')} value={count} />
          ))}
          <StatCard label="Available agents" value={data?.available_agents ?? 0} />
        </div>
      )}
      <Workflow />
    </section>
  );
}
