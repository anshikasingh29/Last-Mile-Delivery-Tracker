import React from 'react';
import Icon from './Icon';

export default function TrackingTimeline({ tracking = [] }) {
  return <div className="timeline">{tracking.map((event, index) => <div className={`timelineItem ${index === 0 ? 'latest' : ''}`} key={`${event.created_at}-${index}`}><div className="timelineDot"><Icon name={event.status === 'DELIVERED' ? 'check' : 'package'} size={12}/></div><div className="timelineBody"><div><strong>{event.status.replaceAll('_', ' ')}</strong>{index === 0 && <span className="latestTag">LATEST</span>}</div><small>{new Date(event.created_at).toLocaleString()} · {event.note || 'Status updated'}</small></div></div>)}</div>;
}
