const express = require('express');
const cors = require('cors');
const { validate, values } = require('./utils');
const { createMetrics } = require('./metrics');

// Construit l'application Express sans la démarrer : les tests la lancent eux-mêmes.
function createApp(pool) {
  const app = express();
  const metrics = createMetrics(pool);

  app.use(cors());
  app.use(express.json());
  app.use(metrics.middleware);

  // Métriques pour Prometheus
  app.get('/metrics', metrics.handler);

  // Santé de l'API (healthcheck Docker, tests de fumée)
  app.get('/api/health', async (req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok', database: 'connected' });
    } catch (e) { res.status(503).json({ status: 'error', database: e.message }); }
  });

  // CREATE
  app.post('/api/products', async (req, res) => {
    const err = validate(req.body);
    if (err) return res.status(400).json({ error: err });
    try {
      const r = await pool.query(
        `INSERT INTO products (name, description, price, quantity, category, brand, image_url, old_price)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`, values(req.body));
      res.status(201).json(r.rows[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // READ (liste)
  app.get('/api/products', async (req, res) => {
    try {
      const r = await pool.query('SELECT * FROM products ORDER BY id DESC');
      res.json(r.rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // READ (un produit)
  app.get('/api/products/:id', async (req, res) => {
    try {
      const r = await pool.query('SELECT * FROM products WHERE id=$1', [req.params.id]);
      if (!r.rows.length) return res.status(404).json({ error: 'Produit introuvable' });
      res.json(r.rows[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // UPDATE
  app.put('/api/products/:id', async (req, res) => {
    const err = validate(req.body);
    if (err) return res.status(400).json({ error: err });
    try {
      const r = await pool.query(
        `UPDATE products SET name=$1, description=$2, price=$3, quantity=$4,
         category=$5, brand=$6, image_url=$7, old_price=$8 WHERE id=$9 RETURNING *`,
        [...values(req.body), req.params.id]);
      if (!r.rows.length) return res.status(404).json({ error: 'Produit introuvable' });
      res.json(r.rows[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  // DELETE
  app.delete('/api/products/:id', async (req, res) => {
    try {
      const r = await pool.query('DELETE FROM products WHERE id=$1 RETURNING id', [req.params.id]);
      if (!r.rows.length) return res.status(404).json({ error: 'Produit introuvable' });
      res.json({ message: 'Produit supprimé' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  return app;
}

module.exports = { createApp };
