-- =============================================================
-- Veterinary Clinic - Complete Database Schema (MySQL)
-- =============================================================
-- Single database covering all 5 modules:
--   M1 User & Pet Management | M2 Appointments | M3 Medical Records
--   M4 Medicine Inventory    | M5 Billing & Payment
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

CREATE DATABASE IF NOT EXISTS veterinary_clinic_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE veterinary_clinic_db;

-- -------------------------------------------------------------
-- M1: USERS & PETS
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
    user_id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name      VARCHAR(150) NOT NULL,
    email          VARCHAR(150) NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,
    phone          VARCHAR(20) DEFAULT NULL,
    role           VARCHAR(30) NOT NULL DEFAULT 'OWNER',
    is_active      TINYINT(1) NOT NULL DEFAULT 1,
    created_at     DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (user_id),
    UNIQUE KEY uq_users_email (email),
    CONSTRAINT ck_users_role CHECK (role IN ('ADMIN', 'STAFF', 'VETERINARIAN', 'OWNER'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pets (
    pet_id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id       INT UNSIGNED NOT NULL,
    pet_name       VARCHAR(100) NOT NULL,
    species        VARCHAR(50) NOT NULL,
    breed          VARCHAR(100) DEFAULT NULL,
    gender         VARCHAR(20) DEFAULT NULL,
    date_of_birth  DATE DEFAULT NULL,
    weight         DECIMAL(6,2) DEFAULT NULL,
    notes          TEXT DEFAULT NULL,
    created_at     DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (pet_id),
    KEY idx_pets_owner (owner_id),
    CONSTRAINT fk_pets_owner
        FOREIGN KEY (owner_id) REFERENCES users (user_id)
        ON UPDATE CASCADE,
    CONSTRAINT ck_pets_gender
        CHECK (gender IS NULL OR gender IN ('MALE', 'FEMALE', 'UNKNOWN')),
    CONSTRAINT ck_pets_weight
        CHECK (weight IS NULL OR weight > 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- M2: APPOINTMENTS
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS appointments (
    appointment_id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
    pet_id           INT UNSIGNED NOT NULL,
    veterinarian_id  INT UNSIGNED NOT NULL,
    appointment_date DATETIME(6) NOT NULL,
    reason           TEXT DEFAULT NULL,
    status           VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at       DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (appointment_id),
    KEY idx_appointments_date (appointment_date),
    KEY idx_appointments_status (status),
    KEY idx_appointments_pet (pet_id),
    KEY idx_appointments_vet (veterinarian_id),
    CONSTRAINT fk_appointments_pet
        FOREIGN KEY (pet_id) REFERENCES pets (pet_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_appointments_veterinarian
        FOREIGN KEY (veterinarian_id) REFERENCES users (user_id)
        ON UPDATE CASCADE,
    CONSTRAINT ck_appointments_status CHECK (status IN (
        'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'
    ))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- M3: MEDICAL RECORDS
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS visits (
    visit_id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    appointment_id    INT UNSIGNED DEFAULT NULL,
    pet_id            INT UNSIGNED NOT NULL,
    veterinarian_id   INT UNSIGNED NOT NULL,
    visit_date        DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    notes             TEXT DEFAULT NULL,
    created_at        DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (visit_id),
    UNIQUE KEY uq_visits_appointment (appointment_id),
    KEY idx_visits_pet (pet_id),
    KEY idx_visits_vet (veterinarian_id),
    CONSTRAINT fk_visits_appointment
        FOREIGN KEY (appointment_id) REFERENCES appointments (appointment_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_visits_pet
        FOREIGN KEY (pet_id) REFERENCES pets (pet_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_visits_veterinarian
        FOREIGN KEY (veterinarian_id) REFERENCES users (user_id)
        ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medical_records (
    record_id       INT UNSIGNED NOT NULL AUTO_INCREMENT,
    visit_id        INT UNSIGNED NOT NULL,
    medical_notes   TEXT DEFAULT NULL,
    allergies       TEXT DEFAULT NULL,
    created_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (record_id),
    UNIQUE KEY uq_medical_records_visit (visit_id),
    CONSTRAINT fk_medical_records_visit
        FOREIGN KEY (visit_id) REFERENCES visits (visit_id)
        ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diagnoses (
    diagnosis_id    INT UNSIGNED NOT NULL AUTO_INCREMENT,
    visit_id        INT UNSIGNED NOT NULL,
    diagnosis_name  VARCHAR(200) NOT NULL,
    description     TEXT DEFAULT NULL,
    created_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (diagnosis_id),
    KEY idx_diagnoses_visit (visit_id),
    CONSTRAINT fk_diagnoses_visit
        FOREIGN KEY (visit_id) REFERENCES visits (visit_id)
        ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medicines (
    medicine_id    INT UNSIGNED NOT NULL AUTO_INCREMENT,
    medicine_name  VARCHAR(150) NOT NULL,
    description    TEXT DEFAULT NULL,
    unit_price     DECIMAL(10,2) NOT NULL,
    stock_quantity DECIMAL(10,2) NOT NULL DEFAULT 0,
    reorder_level  DECIMAL(10,2) NOT NULL DEFAULT 10,
    expiry_date    DATE DEFAULT NULL,
    created_at     DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (medicine_id),
    KEY idx_medicines_name (medicine_name),
    CONSTRAINT ck_medicines_unit_price   CHECK (unit_price >= 0),
    CONSTRAINT ck_medicines_stock        CHECK (stock_quantity >= 0),
    CONSTRAINT ck_medicines_reorder      CHECK (reorder_level >= 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS treatments (
    treatment_id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    visit_id              INT UNSIGNED NOT NULL,
    medicine_id           INT UNSIGNED DEFAULT NULL,
    treatment_description TEXT NOT NULL,
    dosage                VARCHAR(100) DEFAULT NULL,
    duration              VARCHAR(100) DEFAULT NULL,
    created_at            DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (treatment_id),
    KEY idx_treatments_visit (visit_id),
    KEY idx_treatments_medicine (medicine_id),
    CONSTRAINT fk_treatments_visit
        FOREIGN KEY (visit_id) REFERENCES visits (visit_id)
        ON UPDATE CASCADE,
    CONSTRAINT fk_treatments_medicine
        FOREIGN KEY (medicine_id) REFERENCES medicines (medicine_id)
        ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- M4: MEDICINE TRANSACTIONS
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS medicine_transactions (
    transaction_id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
    medicine_id      INT UNSIGNED NOT NULL,
    user_id          INT UNSIGNED DEFAULT NULL,
    transaction_type VARCHAR(30) NOT NULL,
    quantity         DECIMAL(10,2) NOT NULL,
    transaction_date DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    notes            TEXT DEFAULT NULL,
    PRIMARY KEY (transaction_id),
    KEY idx_medtx_date (transaction_date),
    KEY idx_medtx_medicine (medicine_id),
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
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- M5: BILLING & PAYMENT
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS services (
    service_id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
    service_name VARCHAR(150) NOT NULL,
    description  TEXT DEFAULT NULL,
    price        DECIMAL(10,2) NOT NULL,
    is_active    TINYINT(1) NOT NULL DEFAULT 1,
    PRIMARY KEY (service_id),
    CONSTRAINT ck_services_price CHECK (price >= 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoices (
    invoice_id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
    invoice_number    VARCHAR(30) NOT NULL,
    visit_id          INT UNSIGNED NOT NULL,
    created_by        INT UNSIGNED NOT NULL,
    invoice_date      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    subtotal          DECIMAL(10,2) NOT NULL DEFAULT 0,
    discount          DECIMAL(10,2) NOT NULL DEFAULT 0,
    tax               DECIMAL(10,2) NOT NULL DEFAULT 0,
    total_amount      DECIMAL(10,2) NOT NULL DEFAULT 0,
    paid_amount       DECIMAL(10,2) NOT NULL DEFAULT 0,
    remaining_amount  DECIMAL(10,2) NOT NULL DEFAULT 0,
    invoice_status    VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    payment_status    VARCHAR(30) NOT NULL DEFAULT 'UNPAID',
    PRIMARY KEY (invoice_id),
    UNIQUE KEY uq_invoices_number (invoice_number),
    UNIQUE KEY uq_invoices_visit (visit_id),
    KEY idx_invoices_date (invoice_date),
    KEY idx_invoices_payment_status (payment_status),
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
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoice_items (
    item_id     INT UNSIGNED NOT NULL AUTO_INCREMENT,
    invoice_id  INT UNSIGNED NOT NULL,
    item_type   VARCHAR(20) NOT NULL,
    service_id  INT UNSIGNED DEFAULT NULL,
    medicine_id INT UNSIGNED DEFAULT NULL,
    item_name   VARCHAR(150) NOT NULL,
    quantity    DECIMAL(10,2) NOT NULL DEFAULT 1,
    unit_price  DECIMAL(10,2) NOT NULL,
    line_total  DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (item_id),
    KEY idx_invoice_items_invoice (invoice_id),
    KEY idx_invoice_items_service (service_id),
    KEY idx_invoice_items_medicine (medicine_id),
    CONSTRAINT fk_invoice_items_invoice
        FOREIGN KEY (invoice_id) REFERENCES invoices (invoice_id)
        ON UPDATE CASCADE,
    -- NOTE: ON UPDATE RESTRICT (not CASCADE) is required on MySQL 8.0: a column
    -- used in a CHECK constraint (ck_invoice_items_reference) cannot participate
    -- in an FK referential action. IDs are never updated, so RESTRICT is safe.
    CONSTRAINT fk_invoice_items_service
        FOREIGN KEY (service_id) REFERENCES services (service_id)
        ON UPDATE RESTRICT,
    CONSTRAINT fk_invoice_items_medicine
        FOREIGN KEY (medicine_id) REFERENCES medicines (medicine_id)
        ON UPDATE RESTRICT,
    CONSTRAINT ck_invoice_items_type CHECK (item_type IN ('SERVICE', 'MEDICINE')),
    CONSTRAINT ck_invoice_items_amounts CHECK (
        quantity > 0 AND unit_price >= 0 AND line_total >= 0
    ),
    CONSTRAINT ck_invoice_items_reference CHECK (
        (item_type = 'SERVICE' AND service_id IS NOT NULL AND medicine_id IS NULL)
        OR
        (item_type = 'MEDICINE' AND medicine_id IS NOT NULL AND service_id IS NULL)
    )
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payments (
    payment_id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    invoice_id            INT UNSIGNED NOT NULL,
    received_by           INT UNSIGNED NOT NULL,
    amount                DECIMAL(10,2) NOT NULL,
    payment_method        VARCHAR(30) NOT NULL,
    payment_date          DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    transaction_reference VARCHAR(150) DEFAULT NULL,
    notes                 TEXT DEFAULT NULL,
    PRIMARY KEY (payment_id),
    KEY idx_payments_date (payment_date),
    KEY idx_payments_invoice (invoice_id),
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
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================
-- DEMO USERS (credentials)
-- =============================================================
-- This is the ONLY place where demo accounts are created.
-- Passwords are stored as SHA2(email + ':' + password, 256), which is
-- what backend/backend.js checks at login.
--
--   ROLE           EMAIL                    PASSWORD
--   ADMIN          admin@vetclinic.local    admin123
--   VETERINARIAN   sara@vetclinic.local     vet123
--   OWNER          ahmed@vetclinic.local    user123
--
-- To change a password: edit the plain text inside SHA2(...) below and
-- run this file again. To add a user, copy one of the rows (keep the
-- email and the SHA2 text in sync). New users can also register from
-- the login page.
-- -------------------------------------------------------------

INSERT INTO users (user_id, full_name, email, password_hash, phone, role) VALUES
  (1, 'Dr. Clinic Admin', 'admin@vetclinic.local',
      SHA2(CONCAT('admin@vetclinic.local', ':admin123'), 256), '01000000001', 'ADMIN'),
  (2, 'Dr. Sara Hassan', 'sara@vetclinic.local',
      SHA2(CONCAT('sara@vetclinic.local', ':vet123'), 256), '01000000002', 'VETERINARIAN'),
  (3, 'Ahmed Mostafa', 'ahmed@vetclinic.local',
      SHA2(CONCAT('ahmed@vetclinic.local', ':user123'), 256), '01000000003', 'OWNER')
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  email = VALUES(email),
  password_hash = VALUES(password_hash),
  phone = VALUES(phone),
  role = VALUES(role),
  is_active = 1;

-- -------------------------------------------------------------
-- Demo clinic data (pets, appointments, records, inventory, billing)
-- -------------------------------------------------------------

INSERT INTO pets (pet_id, owner_id, pet_name, species, breed, gender, date_of_birth, weight, notes) VALUES
  (1, 3, 'Buddy', 'Dog', 'Golden Retriever', 'MALE', '2021-05-10', 28.50, 'Friendly and energetic.'),
  (2, 3, 'Luna', 'Cat', 'Persian', 'FEMALE', '2022-08-01', 4.20, 'Shy with strangers.'),
  (3, 1, 'Max', 'Dog', 'Labrador', 'MALE', '2020-03-15', 32.00, 'Clinic resident dog.')
ON DUPLICATE KEY UPDATE
  owner_id = VALUES(owner_id),
  pet_name = VALUES(pet_name),
  species = VALUES(species),
  breed = VALUES(breed),
  gender = VALUES(gender),
  date_of_birth = VALUES(date_of_birth),
  weight = VALUES(weight),
  notes = VALUES(notes);

INSERT INTO appointments (appointment_id, pet_id, veterinarian_id, appointment_date, reason, status) VALUES
  (1, 1, 2, '2026-12-05 10:00:00', 'Annual checkup', 'CONFIRMED'),
  (2, 2, 2, '2026-12-06 12:30:00', 'Vaccination', 'PENDING'),
  (3, 1, 2, '2024-12-01 10:30:00', 'Routine checkup', 'COMPLETED')
ON DUPLICATE KEY UPDATE
  pet_id = VALUES(pet_id),
  veterinarian_id = VALUES(veterinarian_id),
  appointment_date = VALUES(appointment_date),
  reason = VALUES(reason),
  status = VALUES(status);

INSERT INTO visits (visit_id, appointment_id, pet_id, veterinarian_id, visit_date, notes) VALUES
  (1, NULL, 1, 2, '2024-12-01 10:30:00', 'Annual checkup'),
  (2, NULL, 2, 2, '2024-12-02 14:15:00', 'Skin irritation'),
  (3, NULL, 3, 2, '2024-12-03 09:00:00', 'Post-surgery review')
ON DUPLICATE KEY UPDATE
  pet_id = VALUES(pet_id),
  veterinarian_id = VALUES(veterinarian_id),
  visit_date = VALUES(visit_date),
  notes = VALUES(notes);

INSERT INTO medical_records (record_id, visit_id, medical_notes, allergies) VALUES
  (1, 1, 'Healthy. Vaccinations are up to date.', 'None known'),
  (2, 2, 'Mild dermatitis. Flea treatment prescribed.', 'None known'),
  (3, 3, 'Post-surgery recovery is normal.', 'Penicillin')
ON DUPLICATE KEY UPDATE
  medical_notes = VALUES(medical_notes),
  allergies = VALUES(allergies);

INSERT INTO diagnoses (diagnosis_id, visit_id, diagnosis_name, description) VALUES
  (1, 1, 'Healthy', 'Routine checkup, no issues found.'),
  (2, 2, 'Dermatitis', 'Skin irritation caused by fleas.'),
  (3, 3, 'Post-surgical review', 'Healing well after surgery.')
ON DUPLICATE KEY UPDATE
  diagnosis_name = VALUES(diagnosis_name),
  description = VALUES(description);

INSERT INTO medicines (medicine_id, medicine_name, description, unit_price, stock_quantity, reorder_level, expiry_date) VALUES
  (1, 'Amoxicillin 250mg', 'Broad-spectrum antibiotic capsules.', 12.50, 100, 20, '2027-06-30'),
  (2, 'Meloxicam 5mg/ml', 'Injectable pain relief for dogs and cats.', 24.00, 60, 15, '2027-03-31'),
  (3, 'Fipronil Spot-On', 'Flea and tick treatment for pets.', 18.75, 80, 20, '2028-01-31'),
  (4, 'Vitamin B Complex', 'Supportive vitamin injection.', 9.90, 50, 10, '2026-12-31'),
  (5, 'Saline 0.9% 500ml', 'Sterile isotonic saline solution.', 3.25, 200, 50, '2028-09-30')
ON DUPLICATE KEY UPDATE
  medicine_name = VALUES(medicine_name),
  description = VALUES(description),
  unit_price = VALUES(unit_price),
  stock_quantity = VALUES(stock_quantity),
  reorder_level = VALUES(reorder_level),
  expiry_date = VALUES(expiry_date);

INSERT INTO treatments (treatment_id, visit_id, medicine_id, treatment_description, dosage, duration) VALUES
  (1, 2, 3, 'Apply spot-on flea treatment monthly.', '1 pipette', '3 months'),
  (2, 3, 1, 'Antibiotic course after surgery.', '250 mg twice daily', '7 days')
ON DUPLICATE KEY UPDATE
  medicine_id = VALUES(medicine_id),
  treatment_description = VALUES(treatment_description),
  dosage = VALUES(dosage),
  duration = VALUES(duration);

INSERT INTO services (service_id, service_name, description, price, is_active) VALUES
  (1, 'Consultation Fee', 'Standard veterinary consultation.', 15.10, 1),
  (2, 'Examination', 'Physical examination.', 13.25, 1),
  (3, 'Surgery Fee', 'Minor surgical procedure.', 25.80, 1)
ON DUPLICATE KEY UPDATE
  service_name = VALUES(service_name),
  description = VALUES(description),
  price = VALUES(price),
  is_active = VALUES(is_active);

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

-- invoice_items / payments have no natural unique key, so clear the demo
-- rows before inserting them again (keeps this file safe to re-run).
DELETE ii FROM invoice_items ii
JOIN invoices i ON ii.invoice_id = i.invoice_id
WHERE i.invoice_number IN ('INV-2024-001', 'INV-2024-002', 'INV-2024-003');

DELETE p FROM payments p
JOIN invoices i ON p.invoice_id = i.invoice_id
WHERE i.invoice_number IN ('INV-2024-001', 'INV-2024-002', 'INV-2024-003');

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

-- -------------------------------------------------------------
-- Verification: list all tables in the database
-- -------------------------------------------------------------

SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'veterinary_clinic_db'
  AND TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;
