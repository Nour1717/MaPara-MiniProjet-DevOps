CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  category VARCHAR(50) DEFAULT 'Autre',
  brand VARCHAR(50) DEFAULT '',
  image_url TEXT DEFAULT '',
  old_price NUMERIC(10,2),
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO products (name, brand, category, price, old_price, quantity, description) VALUES
('Sensibio H2O Eau micellaire 500ml', 'Bioderma', 'Visage', 38.90, 48.60, 25, 'Nettoie et démaquille les peaux sensibles'),
('Effaclar Gel moussant 200ml', 'La Roche-Posay', 'Visage', 32.50, NULL, 18, 'Gel nettoyant pour peaux grasses'),
('Hydrance Crème légère 40ml', 'Avène', 'Visage', 29.90, NULL, 12, 'Hydratation quotidienne'),
('Atoderm Crème corps 500ml', 'Bioderma', 'Corps', 45.00, 56.25, 10, 'Crème nourrissante peaux sèches'),
('Baume corporel Lipikar 400ml', 'La Roche-Posay', 'Corps', 52.00, NULL, 8, 'Baume relipidant'),
('Shampooing Kerium 200ml', 'La Roche-Posay', 'Cheveux', 27.80, NULL, 15, 'Shampooing antipelliculaire'),
('Anthelios SPF50+ 50ml', 'La Roche-Posay', 'Solaire', 49.90, 62.40, 30, 'Protection solaire très haute'),
('Photoderm Max SPF50+ 40ml', 'Bioderma', 'Solaire', 44.50, NULL, 0, 'Protection solaire peaux sensibles'),
('Lait de toilette bébé 500ml', 'Mustela', 'Bébé & Maman', 24.90, 31.10, 20, 'Nettoie visage et corps de bébé'),
('Vitamine C 1000mg 30 comprimés', 'Solgar', 'Compléments', 36.00, NULL, 14, 'Complément alimentaire'),
('Gel douche surgras 400ml', 'Uriage', 'Hygiène', 19.50, 24.40, 22, 'Gel douche doux'),
('Mascara volume extrême', 'Vichy', 'Maquillage', 31.00, NULL, 9, 'Mascara waterproof');
