const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Serve static built client if exists (for production)
const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientBuildPath));

// Weather: GET /api/weather?city=CityName
app.get('/api/weather', async (req, res) => {
  try {
    const city = (req.query.city || '').trim();
    if (!city) return res.status(400).json({ error: 'city query parameter required' });

    // Geocoding via Open-Meteo geocoding API
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const geoResp = await fetch(geoUrl);
    if (!geoResp.ok) throw new Error('geocoding failed');
    const geo = await geoResp.json();
    if (!geo.results || geo.results.length === 0) return res.status(404).json({ error: 'city not found' });

    const { latitude, longitude, name, country, timezone } = geo.results[0];

    // Fetch current weather
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=${encodeURIComponent(timezone||'UTC')}`;
    const wResp = await fetch(weatherUrl);
    if (!wResp.ok) throw new Error('weather fetch failed');
    const wdata = await wResp.json();

    const payload = {
      location: { name, country, latitude, longitude, timezone },
      current: wdata.current_weather || null
    };
    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch weather', details: err.message });
  }
});

// Currency conversion INR -> USD/EUR using exchangerate.host with fallback
app.get('/api/convert', async (req, res) => {
  try {
    const from = (req.query.from || 'INR').toUpperCase();
    // Accept both comma-separated or single symbol
    const toParam = (req.query.to || 'USD,EUR').toUpperCase();
    // sanitize symbols (allow letters and commas only)
    const to = toParam.split(',').map(s => s.trim()).filter(Boolean).join(',');
    const amount = parseFloat(req.query.amount || '1');

    if (!from.match(/^[A-Z]{3}$/)) return res.status(400).json({ error: 'invalid from currency' });
    if (!to || to.split(',').some(t => !t.match(/^[A-Z]{3}$/))) return res.status(400).json({ error: 'invalid to currency list' });
    if (isNaN(amount) || amount <= 0) return res.status(400).json({ error: 'amount must be a positive number' });

    // Primary provider: exchangerate.host
    const primaryUrl = `https://api.exchangerate.host/latest?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`;
    const primaryResp = await fetch(primaryUrl);
    const primaryText = await primaryResp.text();

    // Try parse JSON if possible
    let primaryData;
    try {
      primaryData = JSON.parse(primaryText);
    } catch (e) {
      // not JSON (e.g. HTML error page) — continue to fallback
      primaryData = null;
    }

    // If primary has usable rates, use it
    if (primaryData && primaryData.rates && Object.keys(primaryData.rates).length > 0) {
      const results = {};
      for (const [k, rate] of Object.entries(primaryData.rates)) {
        results[k] = { rate, converted: +(rate * amount).toFixed(4) };
      }
      return res.json({ base: primaryData.base || from, date: primaryData.date, amount, results });
    }

    // Log the unexpected primary response for debugging
    console.error('Primary exchange response not usable', {
      url: primaryUrl,
      status: primaryResp.status,
      body: primaryText.slice(0, 2000) // limit the logged size
    });

    // Fallback: open.er-api.com (or another free API)
    // Example: https://open.er-api.com/v6/latest/INR
    const fallbackUrl = `https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`;
    const fallbackResp = await fetch(fallbackUrl);
    if (!fallbackResp.ok) {
      const t = await fallbackResp.text().catch(()=>null);
      console.error('Fallback provider failed', { url: fallbackUrl, status: fallbackResp.status, body: (t || '').slice(0,1500) });
      throw new Error('exchange API failed (primary + fallback)');
    }
    const fallbackData = await fallbackResp.json();

    // open.er-api.com returns .rates map keyed by currency
    if (!fallbackData || !fallbackData.rates) {
      console.error('Fallback returned unexpected body', { body: JSON.stringify(fallbackData).slice(0,2000) });
      throw new Error('invalid exchange data from fallback provider');
    }

    const results = {};
    for (const k of to.split(',')) {
      const rate = fallbackData.rates[k];
      if (typeof rate !== 'number') {
        // if missing one symbol, attempt to compute via EUR or USD base if available
        results[k] = { rate: null, converted: null, note: 'rate unavailable' };
      } else {
        results[k] = { rate, converted: +(rate * amount).toFixed(4) };
      }
    }

    return res.json({ base: fallbackData.base || from, date: fallbackData.time_last_update_utc || fallbackData.time_next_update_utc || fallbackData.date, amount, results });

  } catch (err) {
    console.error('Currency convert error:', err && err.stack ? err.stack : err);
    res.status(502).json({ error: 'Failed to convert currency', details: err.message || String(err) });
  }
});


// Quotes: simple list + random
const QUOTES = [
  "The best way to get started is to quit talking and begin doing. — Walt Disney",
  "Don't let yesterday take up too much of today. — Will Rogers",
  "We may encounter many defeats but we must not be defeated. — Maya Angelou",
  "Your limitation—it's only your imagination.",
  "Push yourself, because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "Believe you can and you're halfway there.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "Don’t watch the clock; do what it does. Keep going.",
  "The harder you work for something, the greater you’ll feel when you achieve it.",
  "Dream bigger. Do bigger.","Push yourself, because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "Success doesn’t just find you. You have to go out and get it.",
  "The key to success is to focus on goals, not obstacles.",
  "Dream it. Wish it. Do it.","Don’t stop when you’re tired. Stop when you’re done.",
  "If you’re going through hell, keep going.",
  "Your limitation—it’s only your imagination.",
  "Sometimes later becomes never. Do it now.",
  "The way to get started is to quit talking and begin doing.",
  "Hard work beats talent when talent doesn’t work hard.",
  "Don’t wait for opportunity. Create it.",
  "Success is what happens after you have survived all your mistakes.",
  "Don’t be afraid to give up the good to go for the great.",
  "Doubt kills more dreams than failure ever will.",
  "Act as if what you do makes a difference. It does.",
  "You are never too old to set another goal or to dream a new dream.",
  "Success is not how high you have climbed, but how you make a positive difference to the world.",
  "It always seems impossible until it’s done.",
  "Don’t be pushed by your problems. Be led by your dreams.",
  "Work hard in silence, let your success make the noise.",
  "Little things make big days.","You don’t have to be great to start, but you have to start to be great.",
  "Don’t limit your challenges. Challenge your limits.",
  "The future depends on what you do today.","It does not matter how slowly you go as long as you do not stop.",
  "Don’t wish it were easier; wish you were better.","Your only limit is your mind.",
  "Discipline is the bridge between goals and accomplishment.",
  "Make each day your masterpiece.","Do what you can with all you have, wherever you are.",
  "Hustle in silence and let your success shout.","If you want it, work for it.",
  "You get what you work for, not what you wish for.","Don’t call it a dream, call it a plan.","If you believe in yourself anything is possible.","A little progress each day adds up to big results.","Don’t count the days, make the days count.","You are capable of amazing things.","Keep going. Everything you need will come to you at the perfect time.","Success is the sum of small efforts repeated day in and day out.","Don’t wait for the right time. Create it.","Stay hungry, stay foolish.","Every accomplishment starts with the decision to try.","Perseverance is not a long race; it is many short races one after another.","Make your life a masterpiece; imagine no limitations on what you can be, have or do.","Failure is not the opposite of success; it’s part of success.","Learn from yesterday, live for today, hope for tomorrow.","Don’t dream your life, live your dream.","Opportunities don’t happen, you create them.","Start where you are. Use what you have. Do what you can.",
  "If not now, when?","When you feel like quitting, think about why you started.","Do something today that your future self will thank you for.","You don’t find willpower, you create it.","If you can dream it, you can do it.","Success is getting what you want. Happiness is wanting what you get.","Believe in yourself and all that you are.","Strive not to be a success, but rather to be of value.","The secret of getting ahead is getting started.","Be stronger than your excuses.","You don’t have to be perfect to be amazing.","Don’t let yesterday take up too much of today.","Motivation gets you started. Habit keeps you going.","Start small. Think big. Don’t stop.","The best way to predict the future is to create it.","The man who moves a mountain begins by carrying away small stones.","Success is no accident. It is hard work, perseverance, and love of what you do.","Keep your eyes on the stars, and your feet on the ground.","Stay positive, work hard, make it happen.","Dreams don’t work unless you do.","Go the extra mile. It’s never crowded there.","One day or day one. You decide.","Never give up on a dream just because of the time it will take to accomplish it.","Don’t let fear decide your future.","The best view comes after the hardest climb.","If people are doubting how far you can go, go so far that you can’t hear them anymore.","Your passion is waiting for your courage to catch up.","Be so good they can’t ignore you.","Stop being afraid of what could go wrong and start being excited about what could go right.","One step at a time is still progress.","Keep your head high, your heart strong, and your dreams big.","Someday is not a day of the week.","Don’t give up because you had a bad day. Forgive yourself and do better tomorrow.","Do it with passion or not at all.","Don’t just exist, live.","You don’t need to see the whole staircase, just take the first step.","Be yourself; everyone else is already taken.","The only person you are destined to become is the person you decide to be.","Success starts with self-discipline.","When you know what you want, and want it bad enough, you’ll find a way to get it.","Happiness is not something ready-made. It comes from your own actions.","Keep your face always toward the sunshine—and shadows will fall behind you.","Wake up with determination, go to bed with satisfaction."

];

app.get('/api/quotes', (req, res) => {
  const mode = (req.query.mode || 'random');
  if (mode === 'all') return res.json({ quotes: QUOTES });
  const idx = Math.floor(Math.random() * QUOTES.length);
  res.json({ quote: QUOTES[idx] });
});

// Fallback to client index.html for SPA routing
app.get('*', (req, res) => {
  const indexHtml = path.join(clientBuildPath, 'index.html');
  if (require('fs').existsSync(indexHtml)) {
    res.sendFile(indexHtml);
  } else {
    res.status(404).send({ error: 'Not found. In dev use client Vite server.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
