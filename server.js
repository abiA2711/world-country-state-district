'use strict';

const http = require('http');
const url = require('url');
const geo = require('./src/index');

const PORT = 3000;

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  
  // Set headers
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  try {
    // 1. GET /api/countries
    if (pathname === '/api/countries' && req.method === 'GET') {
      res.writeHead(200);
      return res.end(JSON.stringify(geo.getCountries()));
    }

    // 2. GET /api/countries/LK
    const countryMatch = pathname.match(/^\/api\/countries\/([A-Za-z]{2})$/);
    if (countryMatch && req.method === 'GET') {
      const code = countryMatch[1];
      const country = geo.getCountryByCode(code);
      if (!country) {
        res.writeHead(404);
        return res.end(JSON.stringify({ error: 'Country not found' }));
      }
      res.writeHead(200);
      return res.end(JSON.stringify(country));
    }

    // 3. GET /api/countries/LK/subdivisions
    const subdivisionsMatch = pathname.match(/^\/api\/countries\/([A-Za-z]{2})\/subdivisions$/);
    if (subdivisionsMatch && req.method === 'GET') {
      const code = subdivisionsMatch[1];
      const subdivisions = geo.getSubdivisions(code);
      res.writeHead(200);
      return res.end(JSON.stringify(subdivisions));
    }

    // 4. GET /api/countries/LK/subdivisions/Western%20Province/children
    const childrenMatch = pathname.match(/^\/api\/countries\/([A-Za-z]{2})\/subdivisions\/(.+)\/children$/);
    if (childrenMatch && req.method === 'GET') {
      const code = childrenMatch[1];
      const subdivisionName = decodeURIComponent(childrenMatch[2]);
      const children = geo.getSubdivisionChildren(code, subdivisionName);
      res.writeHead(200);
      return res.end(JSON.stringify(children));
    }

    // 5. GET /api/search?q=colombo
    if (pathname === '/api/search' && req.method === 'GET') {
      const query = parsedUrl.query.q || '';
      const results = geo.search(query, { includeSubdivisions: true });
      res.writeHead(200);
      return res.end(JSON.stringify(results));
    }

    // 404 Page Not Found
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Endpoint not found' }));
  } catch (err) {
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  }
});

server.listen(PORT, () => {
  console.log(`\n🚀 Test API Server is running on http://localhost:${PORT}`);
  console.log(`\nCopy/paste these endpoints into Postman to test:`);
  console.log(`---------------------------------------------------------------------`);
  console.log(`1. List all countries:    GET http://localhost:${PORT}/api/countries`);
  console.log(`2. Get Sri Lanka Info:    GET http://localhost:${PORT}/api/countries/LK`);
  console.log(`3. Get LK Provinces:      GET http://localhost:${PORT}/api/countries/LK/subdivisions`);
  console.log(`4. Get LK Districts:      GET http://localhost:${PORT}/api/countries/LK/subdivisions/Western Province/children`);
  console.log(`5. Search Subdivision:    GET http://localhost:${PORT}/api/search?q=Colombo`);
  console.log(`---------------------------------------------------------------------\n`);
});
