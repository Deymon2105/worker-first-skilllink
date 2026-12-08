package com.skilllink.backend.exceptions;

/** Conflicto con el estado actual del recurso (duplicados, reglas de negocio). HTTP 409. */
public class ConflictoException extends RuntimeException {

    public ConflictoException(String mensaje) {
        super(mensaje);
    }
}
