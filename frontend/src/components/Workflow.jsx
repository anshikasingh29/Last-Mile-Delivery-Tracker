import React from 'react';
import Icon from './Icon';

const steps = [
  ['01', 'Create', 'Customer places order'],
  ['02', 'Quote', 'Rules calculate price'],
  ['03', 'Assign', 'Nearest agent selected'],
  ['04', 'Track', 'Every status is logged'],
  ['05', 'Deliver', 'Complete or reschedule'],
];

export default function Workflow() {
  return <div className="workflowCard"><div className="sectionHead"><div><span className="kicker">HOW IT WORKS</span><h3>One flow, no blind spots</h3></div><span className="workflowHint">Built for reliable last-mile operations <Icon name="arrow" size={15}/></span></div><div className="workflowSteps">{steps.map(([number, title, desc], i) => <div className="workflowStep" key={number}><div className="stepNumber">{number}</div><div><strong>{title}</strong><span>{desc}</span></div>{i < steps.length - 1 && <Icon name="chevron" size={17} className="stepChevron"/>}</div>)}</div></div>;
}
