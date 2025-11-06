import React, { useState } from 'react';

export default function Quotes(){
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [all, setAll] = useState(null);

  const getRandom = async () => {
    setLoading(true); setQuote(null); setAll(null);
    const res = await fetch('/api/quotes');
    const j = await res.json();
    setQuote(j.quote);
    setLoading(false);
  };

  const getAll = async () => {
    setLoading(true); setQuote(null); setAll(null);
    const res = await fetch('/api/quotes?mode=all');
    const j = await res.json();
    setAll(j.quotes);
    setLoading(false);
  };

  return (
    <div className="card">
      <h2>Motivational Quotes</h2>
      <div className="row" style={{marginTop:8}}>
        <button className="primary" onClick={getRandom}>Random</button>
        <button onClick={getAll}>Show all</button>
      </div>
      {loading && <p className="muted">Fetching…</p>}
      {quote && <blockquote style={{marginTop:12}}>{quote}</blockquote>}
      {all && (
        <ul style={{marginTop:12}}>
          {all.map((q,i)=>(<li key={i} className="muted">{q}</li>))}
        </ul>
      )}
    </div>
  );
}
