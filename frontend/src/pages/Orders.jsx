import React, { useEffect, useState } from 'react';
import { orders } from '../api';
import OrderDetail from '../components/OrderDetail';
import OrderTable from '../components/OrderTable';

const statuses = ['PLACED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RESCHEDULED'];

export default function Orders({ user }) {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('');

  const load = async () => setItems(await orders(filter ? `?status=${filter}` : ''));

  useEffect(() => {
    load().catch(() => setItems([]));
  }, [filter]);

  return (
    <section>
      <div className="sectionHead">
        <div><h2>Orders</h2><p className="muted">Immutable status timeline is shown per order.</p></div>
        <select value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
      </div>
      <OrderTable items={items} onSelect={setSelected} />
      {selected && <OrderDetail order={selected} user={user} onClose={() => setSelected(null)} onChanged={load} />}
    </section>
  );
}
