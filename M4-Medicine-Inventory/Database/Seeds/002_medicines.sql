-- M4 demo data. Safe to run twice.
-- Categories -> medicines -> opening stock movements.

INSERT INTO medicine_categories (name, description) VALUES
  ('Antibiotic', 'Fights bacterial infections.'),
  ('Anti-inflammatory', 'Pain relief and inflammation control.'),
  ('Parasiticide', 'Flea, tick and worm treatments.'),
  ('Supplement', 'Vitamins and supportive products.'),
  ('Fluid therapy', 'Sterile solutions for hydration.')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO medicines (name, category_id, description, price, expiry_date) VALUES
  ('Amoxicillin 250mg', (SELECT id FROM medicine_categories WHERE name = 'Antibiotic'),
   'Broad-spectrum antibiotic capsules.', 12.50, '2027-06-30'),
  ('Meloxicam 5mg/ml', (SELECT id FROM medicine_categories WHERE name = 'Anti-inflammatory'),
   'Injectable pain relief for dogs and cats.', 24.00, '2027-03-31'),
  ('Fipronil Spot-On', (SELECT id FROM medicine_categories WHERE name = 'Parasiticide'),
   'Flea and tick treatment for pets.', 18.75, '2028-01-31'),
  ('Vitamin B Complex', (SELECT id FROM medicine_categories WHERE name = 'Supplement'),
   'Supportive vitamin injection.', 9.90, '2026-12-31'),
  ('Saline 0.9% 500ml', (SELECT id FROM medicine_categories WHERE name = 'Fluid therapy'),
   'Sterile isotonic saline solution.', 3.25, '2028-09-30')
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id),
  description = VALUES(description),
  price = VALUES(price),
  expiry_date = VALUES(expiry_date);

-- Opening stock: one movement per medicine, only if it has no movement yet.
INSERT INTO stock_movements (medicine_id, change_qty, reason, note)
SELECT m.id, s.qty, 'initial', 'Opening stock'
FROM medicines m
JOIN (
  SELECT 'Amoxicillin 250mg' AS name, 40 AS qty
  UNION ALL SELECT 'Meloxicam 5mg/ml', 18
  UNION ALL SELECT 'Fipronil Spot-On', 25
  UNION ALL SELECT 'Vitamin B Complex', 8
  UNION ALL SELECT 'Saline 0.9% 500ml', 60
) s ON s.name = m.name
WHERE NOT EXISTS (
  SELECT 1 FROM stock_movements sm WHERE sm.medicine_id = m.id
);
