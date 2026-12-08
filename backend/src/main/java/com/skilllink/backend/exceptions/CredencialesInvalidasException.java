package com.skilllink.backend.exceptions;

/** Credenciales incorrectas o token inv\u00e1lido. HTTP 401. */
public class CredencialesInvalidasException extends RuntimeException {

    public CredencialesInvalidasException(String mensaje) {
        super(mensaje);
    }
}
