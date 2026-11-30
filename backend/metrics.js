const client = require('prom-client');
const { routeLabel } = require('./utils');

// Un registre = le catalogue de toutes les métriques de ce service.
function createMetrics(pool) {
  const registry = new client.Registry();

  // Métriques du processus Node : CPU, mémoire, event loop, GC.
  client.collectDefaultMetrics({ register: registry, prefix: 'node_' });

  // Compteur : nombre de requêtes par méthode, route et code HTTP.
  const requestsTotal = new client.Counter({
    name: 'http_requests_total',
    help: 'Nombre total de requetes HTTP traitees',
    labelNames: ['method', 'route', 'status'],
    registers: [registry],
  });

  // Histogramme : durée des requêtes, répartie en tranches (pour le p95).
  const requestDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duree des requetes HTTP en secondes',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
    registers: [registry],
  });

  // Jauge : 1 si PostgreSQL répond, 0 sinon (calculée à chaque scrape).
  new client.Gauge({
    name: 'mapara_database_up',
    help: '1 si la base PostgreSQL repond, 0 sinon',
    registers: [registry],
    async collect() {
      try { await pool.query('SELECT 1'); this.set(1); } catch (e) { this.set(0); }
    },
  });

  // Jauge métier : nombre de produits en base.
  new client.Gauge({
    name: 'mapara_products_total',
    help: 'Nombre de produits enregistres en base',
    registers: [registry],
    async collect() {
      try {
        const r = await pool.query('SELECT COUNT(*)::int AS n FROM products');
        this.set(r.rows[0].n);
      } catch (e) { /* base indisponible : on ne met pas à jour */ }
    },
  });

  // Middleware Express : mesure chaque requête à sa fin.
  function middleware(req, res, next) {
    const stop = requestDuration.startTimer();
    res.on('finish', () => {
      const labels = { method: req.method, route: routeLabel(req), status: String(res.statusCode) };
      requestsTotal.inc(labels);
      stop(labels);
    });
    next();
  }

  // Route GET /metrics lue par Prometheus.
  async function handler(req, res) {
    res.set('Content-Type', registry.contentType);
    res.end(await registry.metrics());
  }

  return { registry, middleware, handler };
}

module.exports = { createMetrics };
