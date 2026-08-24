import React from 'react';

export default function TrackingTimeline({ tracking = [] }) {
  return (
    <div className="timeline">
      {tracking.map((event, index) => (
        <div className="event" key={`${event.created_at}-${index}`}>
          <div className="dot" />
          <div>
            <b>{event.status.replaceAll('_', ' ')}</b>
            <small>
              {new Date(event.created_at).toLocaleString()} · {event.note || 'Status updated'}
            </small>
          </div>
        </div>
      ))}
    </div>
  );
}
