import React from 'react';
import Icon from './Icon';

export default function QuotePreview({ quote, onConfirm }) {
  if (!quote) return null;
  return <div className="quotePanel"><div className="quoteTop"><div><span className="kicker">LIVE PRICE PREVIEW</span><h3>Estimated delivery charge</h3></div><div className="quoteTotal">₹{Number(quote.total_charge).toFixed(2)}</div></div><div className="quoteRoute"><span>{quote.pickup_zone.name}</span><Icon name="arrow" size={15}/><span>{quote.drop_zone.name}</span></div><div className="quoteBreakdown"><div><span>Base charge</span><strong>₹{quote.base_charge}</strong></div><div><span>Weight ({quote.billable_weight_kg} kg)</span><strong>₹{quote.weight_charge}</strong></div><div><span>COD surcharge</span><strong>₹{quote.cod_surcharge}</strong></div></div><div className="quoteNote"><Icon name="check" size={15}/> Billable weight uses the higher of actual and volumetric weight.</div><button className="primaryButton full" onClick={onConfirm}>Confirm & create order <Icon name="arrow" size={17}/></button></div>;
}
