-- [M4] 002 - Medicine catalog (normalized, 3NF).
-- Owner: M4-Medicine-Inventory. Migration order: 002.
--
-- Normalization notes:
--   * medicine_categories holds one row per category  -> no repeated category text (2NF/3NF).
--   * medicines stores only facts about the medicine; current stock is NOT stored here.
--   * stock_movements is the single source of truth for stock: current stock is the SUM of
--     the signed changes, so there is no duplicated/derivable column.
--   * v_medicine_stock is a read-only view that joins the three tables and aggregates stock.

CREATE TABLE IF NOT EXISTS medicine_categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_medicine_categories_name (name)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medicines (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  category_id INT UNSIGNED DEFAULT NULL,
  description TEXT DEFAULT NULL,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  expiry_date DATE DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_medicines_name (name),
  KEY idx_medicines_category_id (category_id),
  CONSTRAINT fk_medicines_category
    FOREIGN KEY (category_id) REFERENCES medicine_categories (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_medicines_price CHECK (price >= 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS stock_movements (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  medicine_id INT UNSIGNED NOT NULL,
  change_qty INT NOT NULL,
  reason VARCHAR(30) NOT NULL DEFAULT 'adjustment',
  note VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_stock_movements_medicine (medicine_id, created_at),
  CONSTRAINT fk_stock_movements_medicine
    FOREIGN KEY (medicine_id) REFERENCES medicines (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_stock_movements_change CHECK (change_qty <> 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW v_medicine_stock AS
SELECT
  m.id,
  m.name,
  m.category_id,
  c.name AS category,
  m.description,
  m.price,
  CAST(COALESCE(SUM(sm.change_qty), 0) AS SIGNED) AS stock_quantity,
  m.expiry_date,
  m.created_at,
  m.updated_at
FROM medicines m
LEFT JOIN medicine_categories c ON c.id = m.category_id
LEFT JOIN stock_movements sm ON sm.medicine_id = m.id
GROUP BY
  m.id, m.name, m.category_id, c.name, m.description,
  m.price, m.expiry_date, m.created_at, m.updated_at;
