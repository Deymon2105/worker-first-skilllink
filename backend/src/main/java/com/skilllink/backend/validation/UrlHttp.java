package com.skilllink.backend.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Valida que un valor opcional sea una URL absoluta con esquema http o https.
 * Null o vacío se considera válido (campo opcional).
 */
@Documented
@Constraint(validatedBy = UrlHttpValidator.class)
@Target({
        ElementType.FIELD,
        ElementType.METHOD,
        ElementType.PARAMETER,
        ElementType.ANNOTATION_TYPE,
        ElementType.TYPE_USE,
        ElementType.RECORD_COMPONENT
})
@Retention(RetentionPolicy.RUNTIME)
public @interface UrlHttp {

    String message() default "Debe ser una URL válida con esquema http o https";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
