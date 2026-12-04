-- M5 demo data for the SHARED schema (database: veterinary_clinic_db).
-- Safe to run twice.
--
-- The shared schema enforces real foreign keys, so this seed also inserts the
-- minimum parent rows M5 needs: users (M1), pets (M1), visits (M3),
-- medicines (M4) and services. Replace these placeholder ids with real
-- module data once M1/M3/M4 backends are integrated.

-- -------------------------------------------------------------
-- Parent rows (placeholder demo data)
-- -------------------------------------------------------------

INSERT INTO users (user_id, full_name, email, password_hash, phone, role) VALUES
  (1, 'Clinic Admin', 'admin@vetclinic.local', 'demo-hash', '01000000001', 'ADMIN'),
  (2, 'Dr. Sara', 'sara@vetclinic.local', 'demo-hash', '01000000002', 'VETERINARIAN'),
  (3, 'Mr. Ahmed', 'ahmed@vetclinic.local', 'demo-hash', '01000000003', 'OWNER')
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  role = VALUES(role);

INSERT INTO pets (pet_id, owner_id, pet_name, species, breed, gender) VALUES
  (1, 3, 'Buddy', 'Dog', 'Golden Retriever', 'MALE'),
  (2, 3, 'Luna', 'Cat', 'Persian', 'FEMALE'),
  (3, 1, 'Max', 'Dog', 'Labrador', 'MALE')
ON DUPLICATE KEY UPDATE
  owner_id = VALUES(owner_id),
  pet_name = VALUES(pet_name),
  species = VALUES(species);

INSERT INTO visits (visit_id, appointment_id, pet_id, veterinarian_id, visit_date, notes) VALUES
  (1, NULL, 1, 2, '2024-12-01 10:30:00', 'Annual checkup'),
  (2, NULL, 2, 2, '2024-12-02 14:15:00', 'Skin irritation'),
  (3, NULL, 3, 2, '2024-12-03 09:00:00', 'Post-surgery review')
ON DUPLICATE KEY UPDATE
  pet_id = VALUES(pet_id),
  veterinarian_id = VALUES(veterinarian_id),
  visit_date = VALUES(visit_date),
  notes = VALUES(notes);

INSERT INTO medicines (medicine_id, medicine_name, description, unit_price, stock_quantity, reorder_level, expiry_date) VALUES
  (1, 'Amoxicillin 250mg', 'Broad-spectrum antibiotic capsules.', 12.50, 100, 20, '2027-06-30'),
  (2, 'Meloxicam 5mg/ml', 'Injectable pain relief for dogs and cats.', 24.00, 60, 15, '2027-03-31'),
  (3, 'Fipronil Spot-On', 'Flea and tick treatment for pets.', 18.75, 80, 20, '2028-01-31'),
  (4, 'Vitamin B Complex', 'Supportive vitamin injection.', 9.90, 50, 10, '2026-12-31'),
  (5, 'Saline 0.9% 500ml', 'Sterile isotonic saline solution.', 3.25, 200, 50, '2028-09-30')
ON DUPLICATE KEY UPDATE
  medicine_name = VALUES(medicine_name),
  unit_price = VALUES(unit_price),
  stock_quantity = VALUES(stock_quantity),
  expiry_date = VALUES(expiry_date);

INSERT INTO services (service_id, service_name, description, price, is_active) VALUES
  (1, 'Consultation Fee', 'Standard veterinary consultation.', 15.10, 1),
  (2, 'Examination', 'Physical examination.', 13.25, 1),
  (3, 'Surgery Fee', 'Minor surgical procedure.', 25.80, 1)
ON DUPLICATE KEY UPDATE
  service_name = VALUES(service_name),
  price = VALUES(price),
  is_active = VALUES(is_active);

-- -------------------------------------------------------------
-- M5 invoices, items, payments
-- -------------------------------------------------------------

INSERT INTO invoices (invoice_number, visit_id, created_by, invoice_date, subtotal, discount, tax, total_amount, paid_amount, remaining_amount, invoice_status, payment_status) VALUES
  ('INV-2024-001', 1, 1, '2024-12-01 10:30:00', 50.00, 5.00, 4.50, 49.50, 0.00, 49.50, 'ISSUED', 'UNPAID'),
  ('INV-2024-002', 2, 1, '2024-12-02 14:15:00', 74.75, 0.00, 6.75, 81.50, 50.00, 31.50, 'ISSUED', 'PARTIALLY_PAID'),
  ('INV-2024-003', 3, 1, '2024-12-03 09:00:00', 120.80, 10.00, 10.80, 120.80, 120.80, 0.00, 'ISSUED', 'PAID')
ON DUPLICATE KEY UPDATE
  visit_id = VALUES(visit_id),
  created_by = VALUES(created_by),
  invoice_date = VALUES(invoice_date),
  subtotal = VALUES(subtotal),
  discount = VALUES(discount),
  tax = VALUES(tax),
  total_amount = VALUES(total_amount),
  paid_amount = VALUES(paid_amount),
  remaining_amount = VALUES(remaining_amount),
  invoice_status = VALUES(invoice_status),
  payment_status = VALUES(payment_status);

-- Remove previous seed rows for these invoices so re-runs stay idempotent
-- (invoice_items/payments have no natural unique key to upsert on).
DELETE ii FROM invoice_items ii
JOIN invoices i ON ii.invoice_id = i.invoice_id
WHERE i.invoice_number IN ('INV-2024-001', 'INV-2024-002', 'INV-2024-003');

DELETE p FROM payments p
JOIN invoices i ON p.invoice_id = i.invoice_id
WHERE i.invoice_number IN ('INV-2024-001', 'INV-2024-002', 'INV-2024-003');

-- Invoice items: MEDICINE rows reference shared medicines, SERVICE rows reference services.
INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'MEDICINE', NULL, m.medicine_id, m.medicine_name, 2, m.unit_price, 2 * m.unit_price
FROM invoices i JOIN medicines m ON m.medicine_name = 'Amoxicillin 250mg'
WHERE i.invoice_number = 'INV-2024-001';

INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'MEDICINE', NULL, m.medicine_id, m.medicine_name, 1, m.unit_price, m.unit_price
FROM invoices i JOIN medicines m ON m.medicine_name = 'Vitamin B Complex'
WHERE i.invoice_number = 'INV-2024-001';

INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'SERVICE', s.service_id, NULL, s.service_name, 1, s.price, s.price
FROM invoices i JOIN services s ON s.service_name = 'Consultation Fee'
WHERE i.invoice_number = 'INV-2024-001';

INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'MEDICINE', NULL, m.medicine_id, m.medicine_name, 1, m.unit_price, m.unit_price
FROM invoices i JOIN medicines m ON m.medicine_name = 'Meloxicam 5mg/ml'
WHERE i.invoice_number = 'INV-2024-002';

INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'MEDICINE', NULL, m.medicine_id, m.medicine_name, 2, m.unit_price, 2 * m.unit_price
FROM invoices i JOIN medicines m ON m.medicine_name = 'Fipronil Spot-On'
WHERE i.invoice_number = 'INV-2024-002';

INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'SERVICE', s.service_id, NULL, s.service_name, 1, s.price, s.price
FROM invoices i JOIN services s ON s.service_name = 'Examination'
WHERE i.invoice_number = 'INV-2024-002';

INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'MEDICINE', NULL, m.medicine_id, m.medicine_name, 10, m.unit_price, 10 * m.unit_price
FROM invoices i JOIN medicines m ON m.medicine_name = 'Saline 0.9% 500ml'
WHERE i.invoice_number = 'INV-2024-003';

INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'MEDICINE', NULL, m.medicine_id, m.medicine_name, 5, m.unit_price, 5 * m.unit_price
FROM invoices i JOIN medicines m ON m.medicine_name = 'Amoxicillin 250mg'
WHERE i.invoice_number = 'INV-2024-003';

INSERT INTO invoice_items (invoice_id, item_type, service_id, medicine_id, item_name, quantity, unit_price, line_total)
SELECT i.invoice_id, 'SERVICE', s.service_id, NULL, s.service_name, 1, s.price, s.price
FROM invoices i JOIN services s ON s.service_name = 'Surgery Fee'
WHERE i.invoice_number = 'INV-2024-003';

-- Payments (received_by references users)
INSERT INTO payments (invoice_id, received_by, amount, payment_method, payment_date, transaction_reference, notes)
SELECT i.invoice_id, 1, 50.00, 'CARD', '2024-12-02 14:30:00', 'TXN-12345', 'Partial payment'
FROM invoices i WHERE i.invoice_number = 'INV-2024-002';

INSERT INTO payments (invoice_id, received_by, amount, payment_method, payment_date, transaction_reference, notes)
SELECT i.invoice_id, 1, 80.00, 'CASH', '2024-12-03 09:30:00', 'CASH-001', 'First payment'
FROM invoices i WHERE i.invoice_number = 'INV-2024-003';

INSERT INTO payments (invoice_id, received_by, amount, payment_method, payment_date, transaction_reference, notes)
SELECT i.invoice_id, 1, 40.80, 'CARD', '2024-12-03 09:35:00', 'TXN-12346', 'Remaining balance'
FROM invoices i WHERE i.invoice_number = 'INV-2024-003';
