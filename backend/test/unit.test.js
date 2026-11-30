// Tests unitaires : fonctions pures, aucune base de données, aucun serveur.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validate, values, routeLabel } = require('../utils');

test('validate accepte un produit correct', () => {
  assert.equal(validate({ name: 'Creme', price: 12.5, quantity: 3 }), null);
});

test('validate refuse un nom vide', () => {
  assert.equal(validate({ name: '   ', price: 10 }), 'Le nom est obligatoire');
});

test('validate refuse un prix absent', () => {
  assert.equal(validate({ name: 'Creme' }), 'Prix invalide');
});

test('validate refuse un prix negatif', () => {
  assert.equal(validate({ name: 'Creme', price: -1 }), 'Prix invalide');
});

test('validate refuse une quantite non entiere', () => {
  assert.equal(validate({ name: 'Creme', price: 5, quantity: 1.5 }), 'Quantité invalide');
});

test('validate refuse un ancien prix invalide', () => {
  assert.equal(validate({ name: 'Creme', price: 5, old_price: 'abc' }), 'Ancien prix invalide');
});

test('values applique les valeurs par defaut', () => {
  const v = values({ name: '  Creme  ', price: 5 });
  assert.equal(v[0], 'Creme');
  assert.equal(v[3], 0);
  assert.equal(v[4], 'Autre');
  assert.equal(v[7], null);
});

test('routeLabel renvoie le motif de la route', () => {
  assert.equal(routeLabel({ route: { path: '/api/products/:id' } }), '/api/products/:id');
});

test('routeLabel renvoie /inconnue pour une route sans motif', () => {
  assert.equal(routeLabel({}), '/inconnue');
});
