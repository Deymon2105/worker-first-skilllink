package com.skilllink.backend.exceptions;

/** Entrada inv\u00e1lida desde el punto de vista de negocio. HTTP 400. */
public class SolicitudInvalidaException extends RuntimeException {

    public SolicitudInvalidaException(String mensaje) {
        super(mensaje);
    }
}
