import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const RESOURCE_NAMES = new Set(['products', 'customers', 'invoices', 'stockMovements']);
const dbPath = join(process.cwd(), 'db.json');
let db = JSON.parse(readFileSync(dbPath, 'utf8'));

function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });

    req.on('error', reject);
  });
}

function createId(resourceName, item) {
  if (item.id) {
    return item.id;
  }

  return `${resourceName}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function matchesFilters(item, searchParams) {
  for (const [key, value] of searchParams.entries()) {
    if (String(item[key]) !== value) {
      return false;
    }
  }

  return true;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const requestUrl = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  const [, resourceName, id] = requestUrl.pathname.match(/^\/api\/([^/]+)\/?([^/]*)/) || [];

  if (!RESOURCE_NAMES.has(resourceName)) {
    sendJson(res, 404, { message: 'Resource not found' });
    return;
  }

  const collection = db[resourceName] || [];

  try {
    if (req.method === 'GET') {
      if (id) {
        const item = collection.find((entry) => String(entry.id) === id);
        sendJson(res, item ? 200 : 404, item || { message: 'Record not found' });
        return;
      }

      const results = collection.filter((item) => matchesFilters(item, requestUrl.searchParams));
      sendJson(res, 200, results);
      return;
    }

    if (req.method === 'POST') {
      const payload = await getRequestBody(req);
      const item = { ...payload, id: createId(resourceName, payload) };
      db = { ...db, [resourceName]: [...collection, item] };
      sendJson(res, 201, item);
      return;
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      if (!id) {
        sendJson(res, 400, { message: 'Record id is required' });
        return;
      }

      const payload = await getRequestBody(req);
      const index = collection.findIndex((entry) => String(entry.id) === id);

      if (index === -1) {
        sendJson(res, 404, { message: 'Record not found' });
        return;
      }

      const item = req.method === 'PATCH'
        ? { ...collection[index], ...payload, id: collection[index].id }
        : { ...payload, id: collection[index].id };
      const nextCollection = [...collection];
      nextCollection[index] = item;
      db = { ...db, [resourceName]: nextCollection };
      sendJson(res, 200, item);
      return;
    }

    if (req.method === 'DELETE') {
      if (!id) {
        sendJson(res, 400, { message: 'Record id is required' });
        return;
      }

      const nextCollection = collection.filter((entry) => String(entry.id) !== id);

      if (nextCollection.length === collection.length) {
        sendJson(res, 404, { message: 'Record not found' });
        return;
      }

      db = { ...db, [resourceName]: nextCollection };
      sendJson(res, 200, {});
      return;
    }

    sendJson(res, 405, { message: 'Method not allowed' });
  } catch (error) {
    sendJson(res, 400, { message: error.message || 'Invalid request' });
  }
}
