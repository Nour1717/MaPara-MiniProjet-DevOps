// Tests d'intégration : vrai serveur Express + vraie base PostgreSQL (CRUD complet).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createPool, initDb } = require('../db');
const { createApp } = require('../app');

let pool;
let serveur;
let base;
let idCree = null;

before(async () => {
  pool = createPool();
  await initDb(pool);
  serveur = createApp(pool).listen(0, '127.0.0.1'); // port 0 : le système choisit un port libre
  await new Promise((resolve) => serveur.once('listening', resolve));
  base = 'http://127.0.0.1:' + serveur.address().port;
});

after(async () => {
  if (idCree) await pool.query('DELETE FROM products WHERE id=$1', [idCree]);
  serveur.closeAllConnections?.();
  await new Promise((resolve) => serveur.close(resolve));
  await pool.end();
});

async function appeler(methode, chemin, corps) {
  const reponse = await fetch(base + chemin, {
    method: methode,
    headers: { 'content-type': 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const json = await reponse.json().catch(() => null);
  return { status: reponse.status, json };
}

test('GET /api/health : API et base connectees', async () => {
  const { status, json } = await appeler('GET', '/api/health');
  assert.equal(status, 200);
  assert.equal(json.database, 'connected');
});

test('POST /api/products sans nom : 400', async () => {
  const { status, json } = await appeler('POST', '/api/products', { price: 10 });
  assert.equal(status, 400);
  assert.equal(json.error, 'Le nom est obligatoire');
});

test('Create : POST /api/products cree un produit', async () => {
  const { status, json } = await appeler('POST', '/api/products', {
    name: 'TEST-CI produit', brand: 'CI', category: 'Visage',
    price: 19.9, old_price: 25, quantity: 3, description: 'Produit cree par les tests',
  });
  assert.equal(status, 201);
  assert.equal(typeof json.id, 'number');
  assert.equal(Number(json.price), 19.9);
  idCree = json.id;
});

test('Read : GET /api/products contient le produit', async () => {
  const { status, json } = await appeler('GET', '/api/products');
  assert.equal(status, 200);
  assert.ok(json.some((p) => p.id === idCree));
});

test('Read : GET /api/products/:id renvoie le produit', async () => {
  const { status, json } = await appeler('GET', '/api/products/' + idCree);
  assert.equal(status, 200);
  assert.equal(json.name, 'TEST-CI produit');
});

test('Update : PUT /api/products/:id modifie le produit', async () => {
  const { status, json } = await appeler('PUT', '/api/products/' + idCree, {
    name: 'TEST-CI modifie', brand: 'CI', category: 'Visage', price: 29.5, quantity: 8,
  });
  assert.equal(status, 200);
  assert.equal(json.name, 'TEST-CI modifie');
  assert.equal(Number(json.price), 29.5);
});

test('Delete : DELETE /api/products/:id supprime le produit', async () => {
  const { status } = await appeler('DELETE', '/api/products/' + idCree);
  assert.equal(status, 200);
  const apres = await appeler('GET', '/api/products/' + idCree);
  assert.equal(apres.status, 404);
  idCree = null;
});

test('GET produit inexistant : 404', async () => {
  const { status } = await appeler('GET', '/api/products/999999999');
  assert.equal(status, 404);
});

test('GET /metrics expose les metriques Prometheus', async () => {
  const reponse = await fetch(base + '/metrics');
  const texte = await reponse.text();
  assert.equal(reponse.status, 200);
  assert.match(texte, /http_requests_total/);
  assert.match(texte, /mapara_database_up 1/);
  assert.match(texte, /mapara_products_total/);
});
