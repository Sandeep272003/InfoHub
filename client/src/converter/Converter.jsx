import React, { useState } from 'react';

export default function Converter(){
  const [amount, setAmount] = useState(1000);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const convert = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await fetch(`/api/convert?from=INR&to=USD,EUR&amount=${encodeURIComponent(amount)}`);
      if (!res.ok) {
        const err = await res.json().catch(()=>({error:'unknown'}));
        throw new Error(err.error || 'Failed to convert');
      }
      const j = await res.json();
      setResult(j);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Currency Converter (INR → USD/EUR)</h2>
      <div className="row" style={{marginTop:8}}>
        <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} />
        <button className="primary" onClick={convert}>Convert</button>
      </div>
      {loading && <p className="muted">Converting…</p>}
      {error && <p style={{color:'#ffb4b4'}}>Error: {error}</p>}
      {result && (
        <div className="result">
          <p className="muted">Base: {result.base} · Date: {result.date}</p>
          <ul>
            {Object.entries(result.results).map(([k,v])=>(
              <li key={k}><strong>{k}:</strong> {v.converted} ({v.rate} per 1 {result.base})</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
