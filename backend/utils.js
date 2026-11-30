// Fonctions pures (sans base de données ni serveur) : faciles à tester.

function validate(body) {
  const { name, price, quantity } = body;
  if (!name || String(name).trim() === '') return 'Le nom est obligatoire';
  if (price === undefined || price === '' || isNaN(price) || Number(price) < 0) return 'Prix invalide';
  if (quantity !== undefined && quantity !== '' && (!Number.isInteger(Number(quantity)) || Number(quantity) < 0)) return 'Quantité invalide';
  const op = body.old_price;
  if (op !== undefined && op !== null && op !== '' && (isNaN(op) || Number(op) < 0)) return 'Ancien prix invalide';
  return null;
}

// Paramètres SQL dans l'ordre : name, description, price, quantity, category, brand, image_url, old_price
function values(b) {
  return [
    b.name.trim(), b.description || '', b.price, b.quantity || 0,
    b.category || 'Autre', b.brand || '', b.image_url || '',
    (b.old_price === undefined || b.old_price === null || b.old_price === '') ? null : b.old_price,
  ];
}

// Étiquette "route" des métriques : le motif de la route (/api/products/:id),
// jamais l'URL réelle, pour éviter une explosion du nombre de séries.
function routeLabel(req) {
  return req && req.route && req.route.path ? req.route.path : '/inconnue';
}

module.exports = { validate, values, routeLabel };
