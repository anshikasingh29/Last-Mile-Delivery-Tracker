import React, { useState } from 'react';
import { api } from '../api';
import TrackingTimeline from './TrackingTimeline';

export default function OrderDetail({ order, user, onClose, onChanged }) {
  const [date, setDate] = useState('');

  const statusUpdate = async (status) => {
    try {
      await api(`/orders/${order.id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status, note: 'Updated from dashboard' }),
      });
      await onChanged();
      onClose();
    } catch (error) {
      alert(error.message);
    }
  };

  const reschedule = async () => {
    if (!date) return;
    try {
      await api(`/orders/${order.id}/reschedule`, {
        method: 'POST',
        body: JSON.stringify({ new_date: date }),
      });
      await onChanged();
      onClose();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="modal">
      <div className="card modalcard">
        <button className="close" onClick={onClose}>×</button>
        <h2>{order.tracking_code}</h2>
        <p>{order.pickup_address} → {order.drop_address}</p>
        <TrackingTimeline tracking={order.tracking} />

        {user.role === 'agent' && (
          <div className="actions">
            {['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED'].map((status) => (
              <button key={status} onClick={() => statusUpdate(status)}>{status.replaceAll('_', ' ')}</button>
            ))}
          </div>
        )}

        {user.role === 'customer' && order.status === 'FAILED' && (
          <div className="actions">
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            <button className="primary" onClick={reschedule}>Reschedule</button>
          </div>
        )}
      </div>
    </div>
  );
}
