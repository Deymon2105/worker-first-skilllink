-- Audit log de acciones administrativas (append-only en uso normal).
CREATE TABLE audit_log (
    id          BIGSERIAL PRIMARY KEY,
    actor_id    BIGINT       NOT NULL REFERENCES personas (id),
    accion      VARCHAR(80)  NOT NULL,
    entidad     VARCHAR(60)  NOT NULL,
    entidad_id  BIGINT,
    detalle     VARCHAR(1000),
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_log_actor ON audit_log (actor_id);
CREATE INDEX idx_audit_log_entidad ON audit_log (entidad, entidad_id);
CREATE INDEX idx_audit_log_created_at ON audit_log (created_at DESC);
