import React from 'react';
import Icon from './Icon';

export default function StatCard({ label, value, icon = 'grid', tone = 'blue' }) {
  return <div className="statCard"><div className={`statIcon ${tone}`}><Icon name={icon} size={19}/></div><div className="statContent"><span>{label}</span><strong>{value}</strong></div><div className="statTrend">Live</div></div>;
}
