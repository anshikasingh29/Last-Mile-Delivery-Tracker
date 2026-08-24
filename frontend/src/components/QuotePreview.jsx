import React from 'react';

export default function QuotePreview({ quote, onConfirm }) {
  if (!quote) return null;
  return (
    <div className="quote">
      <h3>Price preview</h3>
      <div>Zones: <b>{quote.pickup_zone.name} → {quote.drop_zone.name}</b></div>
      <div>Volumetric: {quote.volumetric_weight_kg} kg · Billable: {quote.billable_weight_kg} kg</div>
      <div>Base ₹{quote.base_charge} + Weight ₹{quote.weight_charge} + COD ₹{quote.cod_surcharge}</div>
      <strong>Total ₹{Number(quote.total_charge).toFixed(2)}</strong>
      <button className="primary" onClick={onConfirm}>Confirm order</button>
    </div>
  );
}
