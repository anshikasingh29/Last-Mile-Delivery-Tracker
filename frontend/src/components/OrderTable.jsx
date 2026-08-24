import React from 'react';
import StatusBadge from './StatusBadge';
import Icon from './Icon';

export default function OrderTable({ items, onSelect }) {
  return <div className="tableCard"><div className="tableWrap"><table><thead><tr><th>Tracking ID</th><th>Route</th><th>Status</th><th>Billable</th><th>Charge</th><th>Agent</th><th /></tr></thead><tbody>{items.map((order) => <tr key={order.id} onClick={() => onSelect(order)}><td><div className="trackingCell"><span className="trackingIcon"><Icon name="package" size={15}/></span><div><strong>{order.tracking_code}</strong><small>Order #{order.id}</small></div></div></td><td><div className="routeCell"><span>{order.pickup_zone}</span><Icon name="arrow" size={13}/><span>{order.drop_zone}</span></div></td><td><StatusBadge status={order.status}/></td><td>{order.billable_weight_kg} kg</td><td><strong>₹{Number(order.charge).toFixed(2)}</strong></td><td>{order.agent_id ? `Agent #${order.agent_id}` : <span className="muted">Unassigned</span>}</td><td><Icon name="chevron" size={17} className="rowChevron"/></td></tr>)}</tbody></table></div>{!items.length && <div className="emptyState"><div className="emptyIcon"><Icon name="package" size={24}/></div><strong>No orders found</strong><span>Try another filter or create your first delivery.</span></div>}</div>;
}
