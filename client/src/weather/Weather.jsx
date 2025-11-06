import React, { useState } from 'react';

export default function Weather(){
  const [city, setCity] = useState('Mumbai');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const fetchWeather = async () => {
    setLoading(true); setError(null); setData(null);
    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
      if (!res.ok) {
        const err = await res.json().catch(()=>({error:'unknown'}));
        throw new Error(err.error || 'Failed to fetch');
      }
      const j = await res.json();
      setData(j);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Weather</h2>
      <div className="row" style={{marginTop:8}}>
        <input value={city} onChange={e=>setCity(e.target.value)} />
        <button className="primary" onClick={fetchWeather}>Get</button>
      </div>
      {loading && <p className="muted">Loading…</p>}
      {error && <p style={{color:'#ffb4b4'}}>Error: {error}</p>}
      {data && data.current && (
        <div className="result">
          <h3>{data.location.name}, {data.location.country}</h3>
          <p className="muted">Lat {data.location.latitude.toFixed(2)} · Lon {data.location.longitude.toFixed(2)}</p>
          <p>Temperature: <strong>{data.current.temperature}°C</strong></p>
          <p>Wind Speed: {data.current.windspeed} m/s · Direction: {data.current.winddirection}°</p>
          <p className="muted">Time: {data.current.time}</p>
        </div>
      )}
    </div>
  );
}
