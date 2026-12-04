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

-- -------------------------------------------------------------
-- Verification: list all tables in the database
-- -------------------------------------------------------------

SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'veterinary_clinic_db'
  AND TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;
