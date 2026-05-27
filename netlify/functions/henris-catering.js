// Monkey Media (MONKEYSee) catering data via Azure SQL
// Uses mssql package — if unavailable in serverless, returns graceful fallback

const LOCATION_MAP = {
  'Sandy Springs': 'sandy-springs',
  'Brookhaven': 'brookhaven',
  'Buckhead': 'buckhead',
  'Peachtree Corners': 'peachtree-corners',
  'Piedmont Park': 'piedmont-park',
  'Westside': 'westside',
  'Clayton': 'clayton',
  'Food Truck': 'food-truck',
};

const DB_CONFIG = {
  server: 'prod-monkeymedia-monkeysee.database.windows.net',
  user: 'msds_henris',
  password: 'wCR596ZjV9Cyr7rkv4gMKw1cQYing0IV',
  database: 'dev406_monkeymedia_ca_01',
  port: 1433,
  options: {
    encrypt: true,
    trustServerCertificate: false,
    connectTimeout: 15000,
    requestTimeout: 20000,
  },
};

exports.handler = async (event) => {
  const { startDate, endDate } = event.queryStringParameters || {};
  const start = startDate || new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const end = endDate || new Date().toISOString().slice(0, 10);

  let sql;
  try {
    sql = require('mssql');
  } catch (e) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        locations: [],
        total: 0,
        source: 'unavailable',
        note: 'mssql package not available in this environment',
      }),
    };
  }

  let pool;
  try {
    pool = await sql.connect(DB_CONFIG);

    // First try to discover what views/tables are available
    let rows;
    try {
      // Try the most likely view name
      const result = await pool.request()
        .input('start', sql.Date, start)
        .input('end', sql.Date, end)
        .query(`
          SELECT
            location_name,
            SUM(order_total) AS revenue,
            COUNT(*) AS order_count
          FROM reports.vw_order_summary
          WHERE order_date >= @start AND order_date <= @end
          GROUP BY location_name
          ORDER BY revenue DESC
        `);
      rows = result.recordset;
    } catch (e1) {
      // Try alternate query
      try {
        const result2 = await pool.request()
          .input('start', sql.VarChar, start)
          .input('end', sql.VarChar, end)
          .query(`
            SELECT TOP 100
              TABLE_NAME
            FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_SCHEMA = 'reports'
            ORDER BY TABLE_NAME
          `);
        // Return schema discovery info
        await pool.close();
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify({
            locations: [],
            total: 0,
            source: 'schema_discovery',
            tables: result2.recordset.map(r => r.TABLE_NAME),
            note: 'Connected to Monkey Media but vw_order_summary not found. Tables listed above.',
          }),
        };
      } catch (e2) {
        throw new Error(`Query failed: ${e1.message} | Schema query: ${e2.message}`);
      }
    }

    await pool.close();

    const locations = (rows || []).map(row => ({
      id: LOCATION_MAP[row.location_name] || row.location_name.toLowerCase().replace(/\s+/g, '-'),
      name: row.location_name,
      revenue: parseFloat(row.revenue) || 0,
      orders: parseInt(row.order_count) || 0,
      avgOrder: row.order_count > 0
        ? Math.round((parseFloat(row.revenue) / parseInt(row.order_count)) * 100) / 100
        : 0,
    }));

    const total = locations.reduce((s, l) => s + l.revenue, 0);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        locations,
        total: Math.round(total * 100) / 100,
        source: 'monkey_media',
        dateRange: { start, end },
      }),
    };
  } catch (e) {
    if (pool) {
      try { await pool.close(); } catch (_) {}
    }
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        locations: [],
        total: 0,
        source: 'error',
        note: e.message,
      }),
    };
  }
};
