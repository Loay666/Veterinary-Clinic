-- [M4] Demo medicines for local development. Idempotent by unique name.
INSERT INTO medicines (name, category, description, price, stock_quantity, expiry_date)
VALUES
  ('Amoxicillin 250mg', 'Antibiotic', 'Broad-spectrum antibiotic capsules.', 12.50, 40, '2027-06-30'),
  ('Meloxicam 5mg/ml', 'Anti-inflammatory', 'Injectable pain relief for dogs and cats.', 24.00, 18, '2027-03-31'),
  ('Fipronil Spot-On', 'Parasiticide', 'Flea and tick treatment for pets.', 18.75, 25, '2028-01-31'),
  ('Vitamin B Complex', 'Supplement', 'Supportive vitamin injection.', 9.90, 8, '2026-12-31'),
  ('Saline 0.9% 500ml', 'Fluid therapy', 'Sterile isotonic saline solution.', 3.25, 60, '2028-09-30')
ON DUPLICATE KEY UPDATE
  category = VALUES(category),
  description = VALUES(description),
  price = VALUES(price),
  stock_quantity = VALUES(stock_quantity),
  expiry_date = VALUES(expiry_date);
