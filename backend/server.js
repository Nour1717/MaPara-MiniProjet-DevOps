const { createPool, initDb } = require('./db');
const { createApp } = require('./app');

const pool = createPool();
pool.on('error', (e) => console.error('Erreur pool DB :', e.message));

initDb(pool)
  .then(() => console.log('Table products prête'))
  .catch((e) => console.error('Erreur DB :', e.message));

const app = createApp(pool);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API sur http://localhost:${PORT}`));
