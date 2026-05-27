const https = require('https');

const LOCATIONS = [
  { id: 'food-truck',        name: "Food Truck",        mid: "B9P6JM42Y0DG1", envKey: "CLOVER_FOODTRUCK_API_KEY" },
  { id: 'sandy-springs',     name: "Sandy Springs",     mid: "ZMT81NE2T54Z1", envKey: "CLOVER_SANDYSPRINGS_API_KEY" },
  { id: 'brookhaven',        name: "Brookhaven",        mid: "98K9CNBD6ESM1", envKey: "CLOVER_BROOKHAVEN_API_KEY" },
  { id: 'buckhead',          name: "Buckhead",          mid: "FWS70882BKEY1", envKey: "CLOVER_BUCKHEAD_API_KEY" },
  { id: 'peachtree-corners', name: "Peachtree Corners", mid: "M75D5N3B9C711", envKey: "CLOVER_PTCORNERS_API_KEY" },
  { id: 'piedmont-park',     name: "Piedmont Park",     mid: "8N6SWBNY17NX1", envKey: "CLOVER_PIEDMONT_API_KEY" },
  { id: 'westside',          name: "Westside",          mid: "0FPWXY4D6EDY1", envKey: "CLOVER_WESTSIDE_API_KEY" },
  { id: 'clayton',           name: "Clayton",           mid: "X5AJF514H48T1", envKey: "CLOVER_CLAYTON_API_KEY" },
];

// Global fallback key for backward compat — per-location keys take priority
const FALLBACK_KEY = process.env.CLOVER_HENRIS_API_KEY || '6d41abaf-89c8-9a8c-e2a1-c06eb2d59d52';

function fetchPage(mid, apiKey, start, end, offset) {
  return new Promise((resolve, reject) => {
    const url = `https://api.clover.com/v3/merchants/${mid}/orders?filter=clientCreatedTime>=${start}&filter=clientCreatedTime<${end}&limit=1000&offset=${offset}&orderBy=clientCreatedTime+ASC`;
    const req = https.get(url, { headers: { Authorization: `Bearer ${apiKey}` } }, (res) => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => { req.destroy(); reject(new Error('timeout')); });
  });
}

async function fetchAllOrders(mid, apiKey, start, end) {
  const orders = [];
  let offset = 0;
  while (true) {
    const data = await fetchPage(mid, apiKey, start, end, offset);
    if (data.error || data.message) {
      // Clover returned an error (e.g. wrong merchant for this key)
      return { orders: [], error: data.message || data.error };
    }
    const batch = data.elements || [];
    orders.push(...batch);
    if (batch.length < 1000) break;
    offset += 1000;
  }
  return { orders };
}

function summarizeOrders(orders) {
  const revenue = orders.reduce((s, o) => s + ((o.total || 0) - (o.taxAmount || 0)) / 100, 0);
  return { revenue: Math.round(revenue * 100) / 100, orders: orders.length };
}

function groupByDay(orders, locationId) {
  const map = {};
  for (const order of orders) {
    const d = new Date(order.clientCreatedTime).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!map[d]) map[d] = 0;
    map[d] += ((order.total || 0) - (order.taxAmount || 0)) / 100;
  }
  return map;
}

exports.handler = async (event) => {
  // apiKey resolved per-location below

  const { startDate, endDate } = event.queryStringParameters || {};
  const start = startDate ? new Date(startDate).getTime() : Date.now() - 7 * 86400000;
  const end = endDate ? new Date(endDate).getTime() + 86400000 : Date.now();

  // Fetch all locations in parallel, using per-location API keys
  const results = await Promise.all(
    LOCATIONS.map(async (loc) => {
      const apiKey = process.env[loc.envKey] || FALLBACK_KEY;
      if (!apiKey) {
        return { ...loc, revenue: 0, orders: 0, avgTicket: 0, error: 'No API key configured' };
      }
      try {
        const { orders, error } = await fetchAllOrders(loc.mid, apiKey, start, end);
        if (error) {
          return { ...loc, revenue: 0, orders: 0, avgTicket: 0, error };
        }
        const { revenue, orders: count } = summarizeOrders(orders);
        const avgTicket = count > 0 ? Math.round((revenue / count) * 100) / 100 : 0;
        const dayMap = groupByDay(orders, loc.id);
        return { ...loc, revenue, orders: count, avgTicket, dayMap };
      } catch (e) {
        return { ...loc, revenue: 0, orders: 0, avgTicket: 0, error: e.message };
      }
    })
  );

  // Build per-day totals across all locations
  const allDates = new Set();
  for (const r of results) {
    if (r.dayMap) Object.keys(r.dayMap).forEach(d => allDates.add(d));
  }

  const days = Array.from(allDates).sort().map(date => {
    const locationRevenues = {};
    let total = 0;
    for (const r of results) {
      const v = r.dayMap?.[date] || 0;
      locationRevenues[r.id] = Math.round(v * 100) / 100;
      total += v;
    }
    return { date, locations: locationRevenues, total: Math.round(total * 100) / 100 };
  });

  const locations = results.map(({ dayMap, ...r }) => r);
  const totalRevenue = locations.reduce((s, l) => s + l.revenue, 0);
  const totalOrders = locations.reduce((s, l) => s + l.orders, 0);

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({
      locations,
      total: {
        revenue: Math.round(totalRevenue * 100) / 100,
        orders: totalOrders,
      },
      days,
    }),
  };
};
