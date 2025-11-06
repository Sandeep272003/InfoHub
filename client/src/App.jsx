import React, { useState } from 'react';
import Weather from './weather/Weather';
import Converter from './converter/Converter';
import Quotes from './quotes/Quotes';

export default function App(){
  const [tab, setTab] = useState('about'); // default tab changed to 'about' so it opens first

  return (
    <div className="app">
      <header>
        <h1>InfoHub</h1>
        <nav>
          <button className={tab==='about' ? 'active' : ''} onClick={()=>setTab('about')}>About</button>
          <button className={tab==='weather'? 'active':''} onClick={()=>setTab('weather')}>Weather</button>
          <button className={tab==='convert'? 'active':''} onClick={()=>setTab('convert')}>Currency</button>
          <button className={tab==='quotes'? 'active':''} onClick={()=>setTab('quotes')}>Quotes</button>
        </nav>
      </header>

      <main>
        {tab === 'about' && (
          <div className="card" style={{textAlign:'center'}}>
            <h2 style={{fontSize:'2rem', marginBottom:'10px'}}>Welcome to InfoHub 🌐</h2>
            <p style={{fontSize:'1.2rem', lineHeight:'1.6', maxWidth:'700px', margin:'0 auto'}}>
              <strong>InfoHub</strong> is your all-in-one daily companion — built to simplify everyday life.
              Get instant <b>weather updates</b> for any city around the world 🌤️,
              convert <b>currencies</b> in real-time 💱, and stay motivated with powerful <b>quotes</b> 💬.
              Everything runs seamlessly on one page — fast, practical, and beautifully designed.
            </p>
            <p style={{fontSize:'1.1rem', marginTop:'20px', color:'rgba(230,238,248,0.8)'}}>
              Built with ❤️ using <b>React</b> & <b>Node.js</b> — A ByteXL Full Stack Challenge Project.
            </p>
          </div>
        )}
        {tab === 'weather' && <Weather />}
        {tab === 'convert' && <Converter />}
        {tab === 'quotes' && <Quotes />}
      </main>

      <footer>Built for ByteXL coding challenge — InfoHub</footer>
    </div>
  );
}
