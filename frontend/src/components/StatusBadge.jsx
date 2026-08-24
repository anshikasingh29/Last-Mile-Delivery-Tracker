import React from 'react';

export default function StatusBadge({ status }) {
  return <span className={`status ${status.toLowerCase()}`}>{status.replaceAll('_', ' ')}</span>;
}
