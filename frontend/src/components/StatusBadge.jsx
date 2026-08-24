import React from 'react';
import Icon from './Icon';

const meta = {
  PLACED: ['Placed', 'calendar'], PICKED_UP: ['Picked up', 'check'], IN_TRANSIT: ['In transit', 'truck'], OUT_FOR_DELIVERY: ['Out for delivery', 'location'], DELIVERED: ['Delivered', 'check'], FAILED: ['Failed', 'alert'], RESCHEDULED: ['Rescheduled', 'calendar'],
};

export default function StatusBadge({ status }) {
  const [label, icon] = meta[status] || [status.replaceAll('_', ' '), 'grid'];
  return <span className={`statusBadge status-${status.toLowerCase()}`}><Icon name={icon} size={13}/>{label}</span>;
}
