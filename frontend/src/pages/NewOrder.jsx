import React, { useState } from 'react';
import { api, quote, createOrder } from '../api';
import QuotePreview from '../components/QuotePreview';

const initialForm = {
  pickup_address: 'Connaught Place, New Delhi', drop_address: 'Saket, New Delhi',
  pickup_lat: 28.6315, pickup_lng: 77.2167, drop_lat: 28.5244, drop_lng: 77.2066,
  length_cm: 20, breadth_cm: 20, height_cm: 20, actual_weight_kg: 2,
  order_type: 'B2C', payment_type: 'PREPAID',
};

export default function NewOrder({ onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [priceQuote, setPriceQuote] = useState(null);
  const [error, setError] = useState('');

  const set = (key, value) => setForm({ ...form, [key]: value });

  const geocode = async (type) => {
    const addressKey = type === 'pickup' ? 'pickup_address' : 'drop_address';
    try {
      const result = await api(`/geocode?q=${encodeURIComponent(form[addressKey])}`);
      if (!result) throw new Error('Address could not be geocoded.');
      setForm({
        ...form,
        [addressKey]: result.display_name,
        [`${type}_lat`]: result.lat,
        [`${type}_lng`]: result.lng,
      });
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const getQuote = async () => {
    try {
      setPriceQuote(await quote(form));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const submit = async () => {
    try {
      await createOrder(form);
      onCreated();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h2>Create delivery</h2>
      <p className="muted">Enter addresses and dimensions. Zone detection uses geocoded coordinates.</p>
      <div className="card formgrid">
        <label>Pickup address
          <input value={form.pickup_address} onChange={(e) => set('pickup_address', e.target.value)} />
          <button type="button" onClick={() => geocode('pickup')}>Detect pickup location</button>
        </label>
        <label>Drop address
          <input value={form.drop_address} onChange={(e) => set('drop_address', e.target.value)} />
          <button type="button" onClick={() => geocode('drop')}>Detect drop location</button>
        </label>
        {['length_cm', 'breadth_cm', 'height_cm', 'actual_weight_kg'].map((key) => (
          <label key={key}>{key.replaceAll('_', ' ')}
            <input type="number" value={form[key]} onChange={(e) => set(key, Number(e.target.value))} />
          </label>
        ))}
        <label>Order type
          <select value={form.order_type} onChange={(e) => set('order_type', e.target.value)}><option>B2B</option><option>B2C</option></select>
        </label>
        <label>Payment type
          <select value={form.payment_type} onChange={(e) => set('payment_type', e.target.value)}><option>PREPAID</option><option>COD</option></select>
        </label>
        <div className="coords">Pickup: {form.pickup_lat}, {form.pickup_lng}<br />Drop: {form.drop_lat}, {form.drop_lng}</div>
        <div className="actions"><button className="primary" onClick={getQuote}>Calculate charge</button></div>
        <QuotePreview quote={priceQuote} onConfirm={submit} />
        {error && <div className="error">{error}</div>}
      </div>
    </section>
  );
}
