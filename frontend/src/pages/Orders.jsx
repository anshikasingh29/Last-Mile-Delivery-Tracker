import React, { useEffect, useState } from 'react';
import { orders } from '../api';
import OrderDetail from '../components/OrderDetail';
import OrderTable from '../components/OrderTable';
import Icon from '../components/Icon';

const statuses = ['PLACED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RESCHEDULED'];

export default function Orders({ user }) {
  const [items, setItems] = useState([]); const [selected, setSelected] = useState(null); const [filter, setFilter] = useState(''); const [loading, setLoading] = useState(true);
  const load = async () => { setLoading(true); try { setItems(await orders(filter ? `?status=${filter}` : '')); } catch { setItems([]); } finally { setLoading(false); } };
  useEffect(() => { load(); }, [filter]);
  return <section className="ordersPage">
    <div className="pageIntro"><div><span className="kicker">DELIVERY QUEUE</span><h2>All orders</h2><p>Monitor every parcel from placement through final delivery.</p></div><div className="pageActions"><div className="selectWrap"><Icon name="filter" size={16}/><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All statuses</option>{statuses.map((s) => <option key={s}>{s}</option>)}</select></div><button className="iconButton bordered" onClick={load} title="Refresh"><Icon name="refresh" size={17}/></button></div></div>
    <div className="listMeta"><span><strong>{loading ? '—' : items.length}</strong> visible orders</span><span className="liveNote"><span className="pulse"/>Live data</span></div>
    {loading ? <div className="tableCard loadingTable"><div className="skeletonRow"/><div className="skeletonRow"/><div className="skeletonRow"/></div> : <OrderTable items={items} onSelect={setSelected} />}
    {selected && <OrderDetail order={selected} user={user} onClose={() => setSelected(null)} onChanged={load} />}
  </section>;
}
