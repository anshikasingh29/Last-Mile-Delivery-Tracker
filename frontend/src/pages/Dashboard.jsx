import React, { useEffect, useState } from 'react';
import { api, orders } from '../api';
import StatCard from '../components/StatCard';
import Workflow from '../components/Workflow';
import Icon from '../components/Icon';

export default function Dashboard({ user, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = user.role === 'admin' ? await api('/admin/stats') : await orders();
        if (active) setData(result);
      } catch { if (active) setData(user.role === 'admin' ? {} : []); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [user.role]);

  const total = user.role === 'admin' ? data?.total_orders ?? 0 : data?.length ?? 0;
  const byStatus = data?.by_status || {};
  const delivered = byStatus.DELIVERED ?? 0;
  const failed = byStatus.FAILED ?? 0;

  return <section className="dashboardPage">
    <div className="welcomeRow">
      <div><span className="kicker">GOOD TO SEE YOU</span><h2>Welcome, {user.name?.split(' ')[0]} <span className="wave">✦</span></h2><p>Here’s what’s happening across your delivery network today.</p></div>
      {user.role === 'customer' && <button className="secondaryButton" onClick={() => onNavigate('orders')}><Icon name="package" size={17}/>View all orders</button>}
    </div>

    <div className="heroPanel">
      <div className="heroCopy"><div className="heroBadge"><span className="pulse"/>NETWORK HEALTH · GOOD</div><h3>Keep every delivery<br /><em>moving forward.</em></h3><p>From the first scan to the final doorstep, FleetFlow keeps your team aligned.</p><button className="heroButton" onClick={() => onNavigate(user.role === 'customer' ? 'new' : 'orders')}>{user.role === 'customer' ? 'Create a delivery' : 'Open order queue'}<Icon name="arrow" size={17}/></button></div>
      <div className="heroVisual"><div className="routeLine"><span className="routeDot start"/><span className="routeDot mid"/><span className="routeDot end"/></div><div className="routeCard"><div className="routeIcon"><Icon name="truck"/></div><div><strong>{user.role === 'admin' ? `${total} total orders` : `${total} orders`}</strong><span>across your network</span></div></div><div className="floatingStat"><span>Delivered</span><strong>{user.role === 'admin' ? delivered : '—'}</strong><small>today</small></div></div>
    </div>

    {user.role === 'admin' ? <div className="statsGrid">
      <StatCard label="Total orders" value={loading ? '—' : total} icon="package" tone="blue" />
      <StatCard label="In transit" value={loading ? '—' : (byStatus.IN_TRANSIT ?? 0)} icon="truck" tone="violet" />
      <StatCard label="Delivered" value={loading ? '—' : delivered} icon="check" tone="green" />
      <StatCard label="Needs attention" value={loading ? '—' : failed} icon="alert" tone="orange" />
    </div> : <div className="statsGrid">
      <StatCard label="Your orders" value={loading ? '—' : total} icon="package" tone="blue" />
      <StatCard label="In transit" value={loading ? '—' : data?.filter((o) => ['PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY'].includes(o.status)).length} icon="truck" tone="violet" />
      <StatCard label="Delivered" value={loading ? '—' : data?.filter((o) => o.status === 'DELIVERED').length} icon="check" tone="green" />
      <StatCard label="Action needed" value={loading ? '—' : data?.filter((o) => o.status === 'FAILED').length} icon="alert" tone="orange" />
    </div>}

    <Workflow />
  </section>;
}
