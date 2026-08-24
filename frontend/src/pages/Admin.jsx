import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Admin() {
  const [agents, setAgents] = useState([]);
  const [zones, setZones] = useState([]);
  const [rates, setRates] = useState([]);

  useEffect(() => {
    Promise.all([api('/agents'), api('/zones'), api('/rates')])
      .then(([agentData, zoneData, rateData]) => {
        setAgents(agentData); setZones(zoneData); setRates(rateData);
      })
      .catch((error) => alert(error.message));
  }, []);

  return (
    <section>
      <h2>Admin configuration</h2>
      <div className="grid">
        <div className="card"><h3>Agents</h3>{agents.map((agent) => <div className="row" key={agent.id}><span>{agent.name}</span><span className={agent.available ? 'ok' : 'muted'}>{agent.available ? 'Available' : 'Busy'}</span></div>)}</div>
        <div className="card"><h3>Zones</h3>{zones.map((zone) => <div className="row" key={zone.id}><span>{zone.name}</span><small>{zone.min_lat},{zone.min_lng} → {zone.max_lat},{zone.max_lng}</small></div>)}</div>
        <div className="card"><h3>Rate cards</h3>{rates.slice(0, 12).map((rate) => <div className="row" key={rate.id}><span>{rate.order_type} · {rate.zone_from_id}→{rate.zone_to_id}</span><small>₹{rate.price_per_kg}/kg + ₹{rate.base_charge}</small></div>)}</div>
      </div>
      <p className="muted">Use the documented POST endpoints to add production zones/rates; demo seed data is created automatically.</p>
    </section>
  );
}
