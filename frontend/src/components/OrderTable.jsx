import React from 'react';
import StatusBadge from './StatusBadge';

export default function OrderTable({ items, onSelect }) {
  return (
    <div className="card tablewrap">
      <table>
        <thead>
          <tr>
            <th>Tracking</th><th>Route</th><th>Status</th><th>Weight</th><th>Charge</th><th>Agent</th>
          </tr>
        </thead>
        <tbody>
          {items.map((order) => (
            <tr key={order.id} onClick={() => onSelect(order)}>
              <td><b>{order.tracking_code}</b></td>
              <td>{order.pickup_zone} → {order.drop_zone}</td>
              <td><StatusBadge status={order.status} /></td>
              <td>{order.billable_weight_kg} kg</td>
              <td>₹{Number(order.charge).toFixed(2)}</td>
              <td>{order.agent_id || 'Unassigned'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && <p className="empty">No orders yet.</p>}
    </div>
  );
}
