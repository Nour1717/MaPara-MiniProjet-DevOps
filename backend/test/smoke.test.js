// Test de fumée : le service démarre et répond. Rien de plus.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createPool } = require('../db');
const { createApp } = require('../app');

test('smoke : le service demarre et repond sur /api/health et /metrics', async () => {
  const pool = createPool();
  const serveur = createApp(pool).listen(0, '127.0.0.1');
  await new Promise((resolve) => serveur.once('listening', resolve));
  const base = 'http://127.0.0.1:' + serveur.address().port;

  const sante = await fetch(base + '/api/health');
  const metriques = await fetch(base + '/metrics');
  const typeMetriques = metriques.headers.get('content-type');
  await metriques.text();

  serveur.closeAllConnections?.();
  await new Promise((resolve) => serveur.close(resolve));
  await pool.end();

  assert.equal(sante.status, 200);
  assert.equal(metriques.status, 200);
  assert.match(typeMetriques, /text\/plain/);
});
