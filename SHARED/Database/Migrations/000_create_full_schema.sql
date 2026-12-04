-- =============================================================
-- Veterinary Clinic - Complete Database Schema (PostgreSQL)
-- =============================================================
-- Single database covering all 5 modules:
--   M1 User & Pet Management | M2 Appointments | M3 Medical Records
--   M4 Medicine Inventory    | M5 Billing & Payment
--
-- Run it with:
--   psql "$DATABASE_URL" -f SHARED/Database/Migrations/000_create_full_schema.sql
-- It is safe to run more than once.
--
-- Relationships:
--   Users 1:M Pets, Users 1:M Appointments, Users 1:M Visits,
--   Users 1:M MedicineTransactions, Users 1:M Invoices, Users 1:M Payments
--   Pets 1:M Appointments, Pets 1:M Visits
--   Appointments 1:0..1 Visits
--   Visits 1:0..1 MedicalRecords, Visits 1:M Diagnoses, Visits 1:M Treatments,
--   Visits 1:0..1 Invoices
--   Medicines 1:M Treatments, Medicines 1:M MedicineTransactions,
--   Medicines 1:M InvoiceItems
--   Services 1:M InvoiceItems
--   Invoices 1:M InvoiceItems, Invoices 1:M Payments
-- =============================================================

-- -------------------------------------------------------------
-- M1: USERS & PETS
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
    user_id        SERIAL PRIMARY KEY,
    full_name      VARCHAR(150) NOT NULL,
    email          VARCHAR(150) NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,
    phone          VARCHAR(20) DEFAULT NULL,
    role           VARCHAR(30) NOT NULL DEFAULT 'OWNER',
    is_active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT ck_users_role CHECK (role IN ('ADMIN', 'STAFF', 'VETERINARIAN', 'OWNER'))
);

CREATE TABLE IF NOT EXISTS pets (
    pet_id         SERIAL PRIMARY KEY,
    owner_id       INTEGER NOT NULL,
    pet_name       VARCHAR(100) NOT NULL,
    species        VARCHAR(50) NOT NULL,
    breed          VARCHAR(100) DEFAULT NULL,
    gender         VARCHAR(20) DEFAULT NULL,
    date_of_birth  DATE DEFAULT NULL,
    weight         NUMERIC(6,2) DEFAULT NULL,
    notes          TEXT DEFAULT NULL,
    created_at     TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pets_owner
        FOREIGN KEY (owner_id) REFERENCES users (user_id)
        ON UPDATE CASCADE,
    CONSTRAINT ck_pets_gender
        CHECK (gender IS NULL OR gender IN ('MALE', 'FEMALE', 'UNKNOWN')),
    CONSTRAINT ck_pets_weight
        CHECK (weight IS NULL OR weight > 0)
);

CREATE INDEX IF NOT EXISTS idx_pets_owner ON pets (owner_id);

-- -------------------------------------------------------------
-- M2: APPOINTMENTS
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS appointments (
    appointment_id   SERIAL PRIMARY KEY,
    pet_id           INTEGER NOT NULL,
    veterinarian_id  INTEGER NOT NULL,
    appointment_date TIMESTAMP(6) NOT NULL,
    reason           TEXT DEFAULT NULL,
    status           VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at       TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_appointments_pet
        FOREIGN KEY (pet_id) REFERENCES pets (pet_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_appointments_veterinarian
        FOREIGN KEY (veterinarian_id) REFERENCES users (user_id)
        ON UPDATE CASCADE,
    CONSTRAINT ck_appointments_status CHECK (status IN (
        'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'
    ))
);

CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments (appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments (status);
CREATE INDEX IF NOT EXISTS idx_appointments_pet ON appointments (pet_id);
CREATE INDEX IF NOT EXISTS idx_appointments_vet ON appointments (veterinarian_id);

-- -------------------------------------------------------------
-- M3: MEDICAL RECORDS
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS visits (
    visit_id          SERIAL PRIMARY KEY,
    appointment_id    INTEGER DEFAULT NULL,
    pet_id            INTEGER NOT NULL,
    veterinarian_id   INTEGER NOT NULL,
    visit_date        TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes             TEXT DEFAULT NULL,
    created_at        TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_visits_appointment UNIQUE (appointment_id),
    CONSTRAINT fk_visits_appointment
        FOREIGN KEY (appointment_id) REFERENCES appointments (appointment_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_visits_pet
        FOREIGN KEY (pet_id) REFERENCES pets (pet_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_visits_veterinarian
        FOREIGN KEY (veterinarian_id) REFERENCES users (user_id)
        ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_visits_pet ON visits (pet_id);
CREATE INDEX IF NOT EXISTS idx_visits_vet ON visits (veterinarian_id);

CREATE TABLE IF NOT EXISTS medical_records (
    record_id       SERIAL PRIMARY KEY,
    visit_id        INTEGER NOT NULL,
    medical_notes   TEXT DEFAULT NULL,
    allergies       TEXT DEFAULT NULL,
    created_at      TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_medical_records_visit UNIQUE (visit_id),
    CONSTRAINT fk_medical_records_visit
        FOREIGN KEY (visit_id) REFERENCES visits (visit_id)
        ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS diagnoses (
    diagnosis_id    SERIAL PRIMARY KEY,
    visit_id        INTEGER NOT NULL,
    diagnosis_name  VARCHAR(200) NOT NULL,
    description     TEXT DEFAULT NULL,
    created_at      TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_diagnoses_visit
        FOREIGN KEY (visit_id) REFERENCES visits (visit_id)
        ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_diagnoses_visit ON diagnoses (visit_id);

CREATE TABLE IF NOT EXISTS medicines (
    medicine_id    SERIAL PRIMARY KEY,
    medicine_name  VARCHAR(150) NOT NULL,
    description    TEXT DEFAULT NULL,
    unit_price     NUMERIC(10,2) NOT NULL,
    stock_quantity NUMERIC(10,2) NOT NULL DEFAULT 0,
    reorder_level  NUMERIC(10,2) NOT NULL DEFAULT 10,
    expiry_date    DATE DEFAULT NULL,
    created_at     TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_medicines_unit_price CHECK (unit_price >= 0),
    CONSTRAINT ck_medicines_stock CHECK (stock_quantity >= 0),
    CONSTRAINT ck_medicines_reorder CHECK (reorder_level >= 0)
);

CREATE INDEX IF NOT EXISTS idx_medicines_name ON medicines (medicine_name);

CREATE TABLE IF NOT EXISTS treatments (
    treatment_id          SERIAL PRIMARY KEY,
    visit_id              INTEGER NOT NULL,
    medicine_id           INTEGER DEFAULT NULL,
    treatment_description TEXT NOT NULL,
    dosage                VARCHAR(100) DEFAULT NULL,
    duration              VARCHAR(100) DEFAULT NULL,
    created_at            TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_treatments_visit
        FOREIGN KEY (visit_id) REFERENCES visits (visit_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_treatments_medicine
        FOREIGN KEY (medicine_id) REFERENCES medicines (medicine_id)
        ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_treatments_visit ON treatments (visit_id);
CREATE INDEX IF NOT EXISTS idx_treatments_medicine ON treatments (medicine_id);

-- -------------------------------------------------------------
-- M4: MEDICINE TRANSACTIONS
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS medicine_transactions (
    transaction_id   SERIAL PRIMARY KEY,
    medicine_id      INTEGER NOT NULL,
    user_id          INTEGER DEFAULT NULL,
    transaction_type VARCHAR(30) NOT NULL,
    quantity         NUMERIC(10,2) NOT NULL,
    transaction_date TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes            TEXT DEFAULT NULL,
    CONSTRAINT fk_medtx_medicine
        FOREIGN KEY (medicine_id) REFERENCES medicines (medicine_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_medtx_user
        FOREIGN KEY (user_id) REFERENCES users (user_id)
        ON UPDATE CASCADE,
    CONSTRAINT ck_medtx_type CHECK (transaction_type IN (
        'STOCK_IN', 'DISPENSE', 'ADJUSTMENT', 'RETURN'
    )),
    CONSTRAINT ck_medtx_quantity CHECK (quantity > 0)
);

CREATE INDEX IF NOT EXISTS idx_medtx_date ON medicine_transactions (transaction_date);
CREATE INDEX IF NOT EXISTS idx_medtx_medicine ON medicine_transactions (medicine_id);

-- -------------------------------------------------------------
-- M5: BILLING & PAYMENT
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS services (
    service_id   SERIAL PRIMARY KEY,
    service_name VARCHAR(150) NOT NULL,
    description  TEXT DEFAULT NULL,
    price        NUMERIC(10,2) NOT NULL,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT ck_services_price CHECK (price >= 0)
);

CREATE TABLE IF NOT EXISTS invoices (
    invoice_id        SERIAL PRIMARY KEY,
    invoice_number    VARCHAR(30) NOT NULL,
    visit_id          INTEGER NOT NULL,
    created_by        INTEGER NOT NULL,
    invoice_date      TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    subtotal          NUMERIC(10,2) NOT NULL DEFAULT 0,
    discount          NUMERIC(10,2) NOT NULL DEFAULT 0,
    tax               NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_amount      NUMERIC(10,2) NOT NULL DEFAULT 0,
    paid_amount       NUMERIC(10,2) NOT NULL DEFAULT 0,
    remaining_amount  NUMERIC(10,2) NOT NULL DEFAULT 0,
    invoice_status    VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    payment_status    VARCHAR(30) NOT NULL DEFAULT 'UNPAID',
    CONSTRAINT uq_invoices_number UNIQUE (invoice_number),
    CONSTRAINT uq_invoices_visit UNIQUE (visit_id),
    CONSTRAINT fk_invoices_visit
        FOREIGN KEY (visit_id) REFERENCES visits (visit_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_invoices_created_by
        FOREIGN KEY (created_by) REFERENCES users (user_id)
        ON UPDATE CASCADE,
    CONSTRAINT ck_invoices_amounts CHECK (
        subtotal >= 0 AND discount >= 0 AND tax >= 0
        AND total_amount >= 0 AND paid_amount >= 0 AND remaining_amount >= 0
    ),
    CONSTRAINT ck_invoices_status CHECK (invoice_status IN (
        'DRAFT', 'ISSUED', 'CANCELLED'
    )),
    CONSTRAINT ck_invoices_payment_status CHECK (payment_status IN (
        'UNPAID', 'PARTIALLY_PAID', 'PAID'
    ))
);

CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices (invoice_date);
CREATE INDEX IF NOT EXISTS idx_invoices_payment_status ON invoices (payment_status);

CREATE TABLE IF NOT EXISTS invoice_items (
    item_id     SERIAL PRIMARY KEY,
    invoice_id  INTEGER NOT NULL,
    item_type   VARCHAR(20) NOT NULL,
    service_id  INTEGER DEFAULT NULL,
    medicine_id INTEGER DEFAULT NULL,
    item_name   VARCHAR(150) NOT NULL,
    quantity    NUMERIC(10,2) NOT NULL DEFAULT 1,
    unit_price  NUMERIC(10,2) NOT NULL,
    line_total  NUMERIC(10,2) NOT NULL,
    CONSTRAINT fk_invoice_items_invoice
        FOREIGN KEY (invoice_id) REFERENCES invoices (invoice_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_invoice_items_service
        FOREIGN KEY (service_id) REFERENCES services (service_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_invoice_items_medicine
        FOREIGN KEY (medicine_id) REFERENCES medicines (medicine_id)
        ON UPDATE CASCADE,
    CONSTRAINT ck_invoice_items_type CHECK (item_type IN ('SERVICE', 'MEDICINE')),
    CONSTRAINT ck_invoice_items_amounts CHECK (
        quantity > 0 AND unit_price >= 0 AND line_total >= 0
    ),
    CONSTRAINT ck_invoice_items_reference CHECK (
        (item_type = 'SERVICE' AND service_id IS NOT NULL AND medicine_id IS NULL)
        OR
        (item_type = 'MEDICINE' AND medicine_id IS NOT NULL AND service_id IS NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice ON invoice_items (invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_service ON invoice_items (service_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_medicine ON invoice_items (medicine_id);

CREATE TABLE IF NOT EXISTS payments (
    payment_id            SERIAL PRIMARY KEY,
    invoice_id            INTEGER NOT NULL,
    received_by           INTEGER NOT NULL,
    amount                NUMERIC(10,2) NOT NULL,
    payment_method        VARCHAR(30) NOT NULL,
    payment_date          TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    transaction_reference VARCHAR(150) DEFAULT NULL,
    notes                 TEXT DEFAULT NULL,
    CONSTRAINT fk_payments_invoice
        FOREIGN KEY (invoice_id) REFERENCES invoices (invoice_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_payments_received_by
        FOREIGN KEY (received_by) REFERENCES users (user_id)
        ON UPDATE CASCADE,
    CONSTRAINT ck_payments_amount CHECK (amount > 0),
    CONSTRAINT ck_payments_method CHECK (payment_method IN (
        'CASH', 'CARD', 'BANK_TRANSFER'
    ))
);

CREATE INDEX IF NOT EXISTS idx_payments_date ON payments (payment_date);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON payments (invoice_id);

-- =============================================================
-- DEMO USERS (credentials)
-- =============================================================
-- This is the ONLY place where demo accounts are created.
-- Passwords are stored as SHA-256 of "email:password" (lowercase email),
-- which is what backend/backend.js checks at login.
--
--   ROLE           EMAIL                    PASSWORD
--   ADMIN          admin@vetclinic.local    admin123
--   VETERINARIAN   sara@vetclinic.local     vet123
--   OWNER          ahmed@vetclinic.local    user123
--
-- To change a password, replace the hash below with a new one. Generate it
-- with Node (the same formula the backend uses):
--
--   node -e "console.log(require('crypto').createHash('sha256').update('admin@vetclinic.local:NEW_PASSWORD').digest('hex'))"
--
-- Then run this file again. To add a user, copy one of the rows (keep the
-- email and the hash in sync). New users can also register from the login
-- page, and the backend hashes their password automatically.
-- -------------------------------------------------------------

INSERT INTO users (user_id, full_name, email, password_hash, phone, role) VALUES
  (1, 'Dr. Clinic Admin', 'admin@vetclinic.local',
      '530cbcb538f4cc50777715bc05b0265082a20051a4b29661770db7b7b9c1b090', '01000000001', 'ADMIN'),
  (2, 'Dr. Sara Hassan', 'sara@vetclinic.local',
      '9da0515865452d1f8f3bff7558900ad92c3324e354cb70ae262933a604b0a1f4', '01000000002', 'VETERINARIAN'),
  (3, 'Ahmed Mostafa', 'ahmed@vetclinic.local',
      'a8ebf88bb5332014f5fa2d49c502e5ed9bfc7efee911f07f50673f356ab3f6eb', '01000000003', 'OWNER')
ON CONFLICT (user_id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  email = EXCLUDED.email,
  password_hash = EXCLUDED.password_hash,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  is_active = TRUE;

-- -------------------------------------------------------------
-- Demo clinic data (pets, appointments, records, inventory, billing)
-- -------------------------------------------------------------

INSERT INTO pets (pet_id, owner_id, pet_name, species, breed, gender, date_of_birth, weight, notes) VALUES
  (1, 3, 'Buddy', 'Dog', 'Golden Retriever', 'MALE', '2021-05-10', 28.50, 'Friendly and energetic.'),
  (2, 3, 'Luna', 'Cat', 'Persian', 'FEMALE', '2022-08-01', 4.20, 'Shy with strangers.'),
  (3, 1, 'Max', 'Dog', 'Labrador', 'MALE', '2020-03-15', 32.00, 'Clinic resident dog.')
ON CONFLICT (pet_id) DO UPDATE SET
  owner_id = EXCLUDED.owner_id,
  pet_name = EXCLUDED.pet_name,
  species = EXCLUDED.species,
  breed = EXCLUDED.breed,
  gender = EXCLUDED.gender,
  date_of_birth = EXCLUDED.date_of_birth,
  weight = EXCLUDED.weight,
  notes = EXCLUDED.notes;

INSERT INTO appointments (appointment_id, pet_id, veterinarian_id, appointment_date, reason, status) VALUES
  (1, 1, 2, '2026-12-05 10:00:00', 'Annual checkup', 'CONFIRMED'),
  (2, 2, 2, '2026-12-06 12:30:00', 'Vaccination', 'PENDING'),
  (3, 1, 2, '2024-12-01 10:30:00', 'Routine checkup', 'COMPLETED')
ON CONFLICT (appointment_id) DO UPDATE SET
  pet_id = EXCLUDED.pet_id,
  veterinarian_id = EXCLUDED.veterinarian_id,
  appointment_date = EXCLUDED.appointment_date,
  reason = EXCLUDED.reason,
  status = EXCLUDED.status;

INSERT INTO visits (visit_id, appointment_id, pet_id, veterinarian_id, visit_date, notes) VALUES
  (1, NULL, 1, 2, '2024-12-01 10:30:00', 'Annual checkup'),
  (2, NULL, 2, 2, '2024-12-02 14:15:00', 'Skin irritation'),
  (3, NULL, 3, 2, '2024-12-03 09:00:00', 'Post-surgery review')
ON CONFLICT (visit_id) DO UPDATE SET
  pet_id = EXCLUDED.pet_id,
  veterinarian_id = EXCLUDED.veterinarian_id,
  visit_date = EXCLUDED.visit_date,
  notes = EXCLUDED.notes;

INSERT INTO medical_records (record_id, visit_id, medical_notes, allergies) VALUES
  (1, 1, 'Healthy. Vaccinations are up to date.', 'None known'),
  (2, 2, 'Mild dermatitis. Flea treatment prescribed.', 'None known'),
  (3, 3, 'Post-surgery recovery is normal.', 'Penicillin')
ON CONFLICT (record_id) DO UPDATE SET
  medical_notes = EXCLUDED.medical_notes,
  allergies = EXCLUDED.allergies;

INSERT INTO diagnoses (diagnosis_id, visit_id, diagnosis_name, description) VALUES
  (1, 1, 'Healthy', 'Routine checkup, no issues found.'),
  (2, 2, 'Dermatitis', 'Skin irritation caused by fleas.'),
  (3, 3, 'Post-surgical review', 'Healing well after surgery.')
ON CONFLICT (diagnosis_id) DO UPDATE SET
  diagnosis_name = EXCLUDED.diagnosis_name,
  description = EXCLUDED.description;

INSERT INTO medicines (medicine_id, medicine_name, description, unit_price, stock_quantity, reorder_level, expiry_date) VALUES
  (1, 'Amoxicillin 250mg', 'Broad-spectrum antibiotic capsules.', 12.50, 100, 20, '2027-06-30'),
  (2, 'Meloxicam 5mg/ml', 'Injectable pain relief for dogs and cats.', 24.00, 60, 15, '2027-03-31'),
  (3, 'Fipronil Spot-On', 'Flea and tick treatment for pets.', 18.75, 80, 20, '2028-01-31'),
  (4, 'Vitamin B Complex', 'Supportive vitamin injection.', 9.90, 50, 10, '2026-12-31'),
  (5, 'Saline 0.9% 500ml', 'Sterile isotonic saline solution.', 3.25, 200, 50, '2028-09-30')
ON CONFLICT (medicine_id) DO UPDATE SET
  medicine_name = EXCLUDED.medicine_name,
  description = EXCLUDED.description,
  unit_price = EXCLUDED.unit_price,
  stock_quantity = EXCLUDED.stock_quantity,
  reorder_level = EXCLUDED.reorder_level,
  expiry_date = EXCLUDED.expiry_date;

INSERT INTO treatments (treatment_id, visit_id, medicine_id, treatment_description, dosage, duration) VALUES
  (1, 2, 3, 'Apply spot-on flea treatment monthly.', '1 pipette', '3 months'),
  (2, 3, 1, 'Antibiotic course after surgery.', '250 mg twice daily', '7 days')
ON CONFLICT (treatment_id) DO UPDATE SET
  medicine_id = EXCLUDED.medicine_id,
  treatment_description = EXCLUDED.treatment_description,
  dosage = EXCLUDED.dosage,
  duration = EXCLUDED.duration;

INSERT INTO services (service_id, service_name, description, price, is_active) VALUES
  (1, 'Consultation Fee', 'Standard veterinary consultation.', 15.10, TRUE),
  (2, 'Examination', 'Physical examination.', 13.25, TRUE),
  (3, 'Surgery Fee', 'Minor surgical procedure.', 25.80, TRUE)
ON CONFLICT (service_id) DO UPDATE SET
  service_name = EXCLUDED.service_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  is_active = EXCLUDED.is_active;

INSERT INTO invoices (invoice_number, visit_id, created_by, invoice_date, subtotal, discount, tax, total_amount, paid_amount, remaining_amount, invoice_status, payment_status) VALUES
  ('INV-2024-001', 1, 1, '2024-12-01 10:30:00', 50.00, 5.00, 4.50, 49.50, 0.00, 49.50, 'ISSUED', 'UNPAID'),
  ('INV-2024-002', 2, 1, '2024-12-02 14:15:00', 74.75, 0.00, 6.75, 81.50, 50.00, 31.50, 'ISSUED', 'PARTIALLY_PAID'),
  ('INV-2024-003', 3, 1, '2024-12-03 09:00:00', 120.80, 10.00, 10.80, 120.80, 120.80, 0.00, 'ISSUED', 'PAID')
ON CONFLICT (invoice_number) DO UPDATE SET
  visit_id = EXCLUDED.visit_id,
  created_by = EXCLUDED.created_by,
  invoice_date = EXCLUDED.invoice_date,
  subtotal = EXCLUDED.subtotal,
  discount = EXCLUDED.discount,
  tax = EXCLUDED.tax,
  total_amount = EXCLUDED.total_amount,
  paid_amount = EXCLUDED.paid_amount,
  remaining_amount = EXCLUDED.remaining_amount,
  invoice_status = EXCLUDED.invoice_status,
  payment_status = EXCLUDED.payment_status;

-- invoice_items / payments have no natural unique key, so clear the demo
-- rows before inserting them again (keeps this file safe to re-run).
DELETE FROM invoice_items
WHERE invoice_id IN (
  SELECT invoice_id FROM invoices
  WHERE invoice_number IN ('INV-2024-001', 'INV-2024-002', 'INV-2024-003')
);

DELETE FROM payments
WHERE invoice_id IN (
  SELECT invoice_id FROM invoices
  WHERE invoice_number IN ('INV-2024-001', 'INV-2024-002', 'INV-2024-003')
);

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

INSERT INTO payments (invoice_id, received_by, amount, payment_method, payment_date, transaction_reference, notes)
SELECT i.invoice_id, 1, 50.00, 'CARD', '2024-12-02 14:30:00', 'TXN-12345', 'Partial payment'
FROM invoices i WHERE i.invoice_number = 'INV-2024-002';

INSERT INTO payments (invoice_id, received_by, amount, payment_method, payment_date, transaction_reference, notes)
SELECT i.invoice_id, 1, 80.00, 'CASH', '2024-12-03 09:30:00', 'CASH-001', 'First payment'
FROM invoices i WHERE i.invoice_number = 'INV-2024-003';

INSERT INTO payments (invoice_id, received_by, amount, payment_method, payment_date, transaction_reference, notes)
SELECT i.invoice_id, 1, 40.80, 'CARD', '2024-12-03 09:35:00', 'TXN-12346', 'Remaining balance'
FROM invoices i WHERE i.invoice_number = 'INV-2024-003';

-- Move the SERIAL counters past the explicit demo ids so new rows do not clash.
SELECT setval(pg_get_serial_sequence('users', 'user_id'), COALESCE((SELECT MAX(user_id) FROM users), 1), TRUE);
SELECT setval(pg_get_serial_sequence('pets', 'pet_id'), COALESCE((SELECT MAX(pet_id) FROM pets), 1), TRUE);
SELECT setval(pg_get_serial_sequence('appointments', 'appointment_id'), COALESCE((SELECT MAX(appointment_id) FROM appointments), 1), TRUE);
SELECT setval(pg_get_serial_sequence('visits', 'visit_id'), COALESCE((SELECT MAX(visit_id) FROM visits), 1), TRUE);
SELECT setval(pg_get_serial_sequence('medical_records', 'record_id'), COALESCE((SELECT MAX(record_id) FROM medical_records), 1), TRUE);
SELECT setval(pg_get_serial_sequence('diagnoses', 'diagnosis_id'), COALESCE((SELECT MAX(diagnosis_id) FROM diagnoses), 1), TRUE);
SELECT setval(pg_get_serial_sequence('medicines', 'medicine_id'), COALESCE((SELECT MAX(medicine_id) FROM medicines), 1), TRUE);
SELECT setval(pg_get_serial_sequence('treatments', 'treatment_id'), COALESCE((SELECT MAX(treatment_id) FROM treatments), 1), TRUE);
SELECT setval(pg_get_serial_sequence('services', 'service_id'), COALESCE((SELECT MAX(service_id) FROM services), 1), TRUE);
SELECT setval(pg_get_serial_sequence('invoices', 'invoice_id'), COALESCE((SELECT MAX(invoice_id) FROM invoices), 1), TRUE);
SELECT setval(pg_get_serial_sequence('invoice_items', 'item_id'), COALESCE((SELECT MAX(item_id) FROM invoice_items), 1), TRUE);
SELECT setval(pg_get_serial_sequence('payments', 'payment_id'), COALESCE((SELECT MAX(payment_id) FROM payments), 1), TRUE);
SELECT setval(pg_get_serial_sequence('medicine_transactions', 'transaction_id'), COALESCE((SELECT MAX(transaction_id) FROM medicine_transactions), 1), TRUE);

-- -------------------------------------------------------------
-- Verification: list all tables in the database
-- -------------------------------------------------------------

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
