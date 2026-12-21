-- Estado de validación de certificaciones (admin).
ALTER TABLE certificaciones
    ADD COLUMN estado VARCHAR(20) NOT NULL DEFAULT 'APROBADA';

ALTER TABLE certificaciones
    ADD CONSTRAINT chk_certificaciones_estado
        CHECK (estado IN ('PENDIENTE', 'APROBADA', 'RECHAZADA'));

CREATE INDEX idx_certificaciones_estado ON certificaciones (estado);
