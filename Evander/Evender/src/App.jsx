import React, { useMemo, useState } from 'react';
import BookingCalendar from './components/books';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

const PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_xxx';
const stripePromise = loadStripe(PUBLISHABLE_KEY);

const EXPERIENCES = [
  {
    id: 'haunted-house',
    name: 'Haunted House Tour',
    price: 1499,
    img: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?q=80&w=800',
    blurb: 'A spooky, story-driven night tour with ambient audio.'
  },
  {
    id: 'cooking-workshop',
    name: 'Cooking Workshop',
    price: 999,
    img: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?q=80&w=800',
    blurb: 'Hands-on pasta from scratch with a pro chef.'
  },
  {
    id: 'mystery-escape',
    name: 'Mystery Escape',
    price: 1299,
    img: 'https://images.unsplash.com/photo-1544551763-7ef420be2a07?q=80&w=800',
    blurb: 'Puzzle-packed escape room experience for teams.'
  }
];

function CheckoutForm({ clientSecret, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError('');

    const { error: submitError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.href
      },
      redirect: 'if_required'
    });

    setSubmitting(false);
    if (submitError) {
      setError(submitError.message || 'Payment failed');
    } else {
      onSuccess?.();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <PaymentElement />
      {error && <div className="error">{error}</div>}
      <button className="btn primary" disabled={!stripe || submitting}>
        {submitting ? 'Processing…' : 'Confirm & Pay'}
      </button>
    </form>
  );
}

export default function App() {
  const [step, setStep] = useState('list'); // list -> details -> pay -> done
  const [selected, setSelected] = useState(null);
  const [dateISO, setDateISO] = useState(null);
  const [name, setName] = useState('');
  const [clientSecret, setClientSecret] = useState('');

  const total = useMemo(() => {
    if (!selected) return 0;
    return selected.price;
  }, [selected]);

  const startBooking = (exp) => {
    setSelected(exp);
    setStep('details');
  };

  const createPI = async () => {
    const res = await fetch('http://localhost:4242/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        experienceId: selected.id,
        date: dateISO,
        name
      })
    });
    const data = await res.json();
    if (data.clientSecret) {
      setClientSecret(data.clientSecret);
      setStep('pay');
    } else {
      alert(data.error || 'Server error');
    }
  };

  const handleSuccess = () => setStep('done');

  return (
    <div className="container">
      <header className="header">
        <h1>Themed Experiences</h1>
        <p className="muted">Responsive React SPA • Interactive Calendar • Stripe test checkout</p>
      </header>

      {step === 'list' && (
        <div className="grid">
          {EXPERIENCES.map(exp => (
            <div key={exp.id} className="card">
              <img src={exp.img} alt={exp.name} className="cover" />
              <h3>{exp.name}</h3>
              <p className="muted">{exp.blurb}</p>
              <div className="row">
                <div className="price">₹{exp.price}</div>
                <button className="btn" onClick={() => startBooking(exp)}>Book</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {step === 'details' && selected && (
        <div className="layout-2">
          <div className="card">
            <h2>{selected.name}</h2>
            <p className="muted">Pick your date & enter your name.</p>

            <label className="label">Your name</label>
            <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g., Lalit" />

            <label className="label">Select date</label>
            <BookingCalendar value={dateISO} onChange={setDateISO} />

            <div className="row end">
              <button className="btn" onClick={()=>setStep('list')}>Back</button>
              <button
                className="btn primary"
                disabled={!name || !dateISO}
                onClick={createPI}
              >
                Continue to Payment
              </button>
            </div>
          </div>

          <div className="card">
            <h3>Summary</h3>
            <ul className="summary">
              <li><span>Experience</span><span>{selected.name}</span></li>
              <li><span>Date</span><span>{dateISO || '-'}</span></li>
              <li><span>Attendee</span><span>{name || '-'}</span></li>
              <li className="total"><span>Total</span><span>₹{total}</span></li>
            </ul>
          </div>
        </div>
      )}

      {step === 'pay' && clientSecret && (
        <div className="layout-2">
          <div className="card">
            <h2>Checkout</h2>
            <p className="muted">Use Stripe test cards (e.g., 4242 4242 4242 4242).</p>
            <Elements options={{ clientSecret, appearance: { theme: 'stripe' } }} stripe={stripePromise}>
              <CheckoutForm clientSecret={clientSecret} onSuccess={handleSuccess} />
            </Elements>
          </div>

          <div className="card">
            <h3>Order</h3>
            <ul className="summary">
              <li><span>Experience</span><span>{selected?.name}</span></li>
              <li><span>Date</span><span>{dateISO}</span></li>
              <li className="total"><span>Total</span><span>₹{total}</span></li>
            </ul>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="center">
          <div className="card center">
            <h2>✅ Payment Successful</h2>
            <p className="muted">You’ll receive a confirmation email (in a real app).</p>
            <button className="btn" onClick={() => { setStep('list'); setSelected(null); setDateISO(null); setName(''); setClientSecret(''); }}>Book another</button>
          </div>
        </div>
      )}

      <footer className="footer">
        <small>Test mode only. Do not use real cards.</small>
      </footer>
    </div>
  );
}
