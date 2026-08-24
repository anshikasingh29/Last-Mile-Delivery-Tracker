import React from 'react';

export default function Workflow() {
  return (
    <div className="card">
      <h3>Core workflow</h3>
      <div className="workflow">
        <span>Order</span><i>→</i><span>Quote</span><i>→</i><span>Assign</span><i>→</i><span>Track</span><i>→</i><span>Deliver / Reschedule</span>
      </div>
    </div>
  );
}
