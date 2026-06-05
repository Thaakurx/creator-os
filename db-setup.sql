-- Run this once in Hostinger's phpMyAdmin
-- (select your database first, then paste this into the SQL tab and click Go)

CREATE TABLE IF NOT EXISTS app_state (
  id         INT          NOT NULL AUTO_INCREMENT,
  data       LONGTEXT     NOT NULL,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
