// 小程式：向 Google Places 查一家店的營業時間。金鑰放在 Vercel 的環境變數 GOOGLE_MAPS_KEY。
module.exports = async (req, res) => {
  const key = process.env.GOOGLE_MAPS_KEY;
  if (!key) return res.status(503).json({ error: 'no_key' });

  // 只讓自己的網站呼叫，避免別人拿去用掉額度
  const ref = String(req.headers.referer || req.headers.origin || '');
  // 沒帶來源的查詢也要擋，否則任何人都能直接呼叫、用掉 Google 額度
  if (!/^https:\/\/xiaotailang-foodmap\.vercel\.app(\/|$)/.test(ref) && !/^http:\/\/localhost(:\d+)?(\/|$)/.test(ref)) {
    return res.status(403).json({ error: 'forbidden' });
  }

  const q = String(req.query.q || '').slice(0, 120);
  const lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng);
  if (!q) return res.status(400).json({ error: 'no_query' });

  const body = { textQuery: q, languageCode: 'zh-TW', maxResultCount: 1 };
  if (isFinite(lat) && isFinite(lng)) {
    body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 800 } };
  }
  try {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.businessStatus,places.regularOpeningHours,places.utcOffsetMinutes'
      },
      body: JSON.stringify(body)
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'google', detail: j.error && j.error.status });
    const p = j.places && j.places[0];
    // 同一家店的結果在 Vercel 快取 12 小時，減少向 Google 查詢的次數
    res.setHeader('Cache-Control', 's-maxage=43200, stale-while-revalidate=86400');
    if (!p) return res.json({ found: false });
    const oh = p.regularOpeningHours || null;
    res.json({
      found: true,
      name: p.displayName && p.displayName.text,
      status: p.businessStatus || null,
      utc: typeof p.utcOffsetMinutes === 'number' ? p.utcOffsetMinutes : null,
      periods: oh && oh.periods ? oh.periods.map(x => ({
        o: x.open ? [x.open.day, x.open.hour || 0, x.open.minute || 0] : null,
        c: x.close ? [x.close.day, x.close.hour || 0, x.close.minute || 0] : null
      })) : null,
      week: oh && oh.weekdayDescriptions || null
    });
  } catch (e) {
    res.status(500).json({ error: 'fetch_failed' });
  }
};
