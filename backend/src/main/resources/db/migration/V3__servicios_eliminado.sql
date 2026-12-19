-- ============================================================
-- SkillLink — V3: baja lógica definitiva de servicios
-- Separa "pausado" (activo = false, reactivable) de
-- "dado de baja" (eliminado = true, oculto definitivamente
-- preservando el historial de solicitudes_contacto).
-- ============================================================

ALTER TABLE servicios
    ADD COLUMN eliminado BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX idx_servicios_eliminado ON servicios (eliminado);
