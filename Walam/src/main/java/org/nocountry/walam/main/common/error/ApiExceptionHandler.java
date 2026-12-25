package org.nocountry.walam.main.common.error;

import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.Map;
import java.util.TreeMap;

/** Todos los errores salen como application/problem+json, con un texto que se le puede mostrar al usuario. */
@Slf4j
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler
    ProblemDetail handle(NotFoundException e) {
        return problem(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail handle(ConflictException e) {
        return problem(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail handle(InvalidRequestException e) {
        return problem(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail handle(InsufficientFundsException e) {
        return problem(HttpStatus.UNPROCESSABLE_ENTITY, e.getMessage());
    }

    /** Dos pedidos a la vez con el mismo dato único: la base rechaza el segundo. */
    @ExceptionHandler
    ProblemDetail handle(DataIntegrityViolationException e) {
        log.warn("Restricción de la base: {}", e.getMostSpecificCause().getMessage());
        return problem(HttpStatus.CONFLICT, "Alguno de los datos ya está en uso.");
    }

    /** No distingue usuario inexistente de clave incorrecta, para no revelar qué usuarios existen. */
    @ExceptionHandler
    ProblemDetail handle(AuthenticationException e) {
        return problem(HttpStatus.UNAUTHORIZED, e instanceof BadCredentialsException
                ? "Usuario o contraseña incorrectos."
                : "Iniciá sesión para continuar.");
    }

    @ExceptionHandler
    ProblemDetail handle(AccessDeniedException e) {
        return problem(HttpStatus.FORBIDDEN, "No tenés permiso para hacer esto.");
    }

    @ExceptionHandler
    ProblemDetail handle(Exception e) {
        log.error("Error no previsto", e);
        return problem(HttpStatus.INTERNAL_SERVER_ERROR, "Algo salió mal de nuestro lado. Probá de nuevo en un rato.");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> errors = new TreeMap<>();
        e.getBindingResult().getFieldErrors().forEach(f -> errors.putIfAbsent(f.getField(), f.getDefaultMessage()));
        ProblemDetail problem = problem(HttpStatus.BAD_REQUEST, "Revisá los datos marcados.");
        problem.setProperty("errors", errors);
        return handleExceptionInternal(e, problem, headers, status, request);
    }

    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(
            HttpMessageNotReadableException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return handleExceptionInternal(
                e, problem(HttpStatus.BAD_REQUEST, "El pedido no se pudo leer."), headers, status, request);
    }

    @Override
    protected ResponseEntity<Object> handleNoResourceFoundException(
            NoResourceFoundException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return handleExceptionInternal(
                e, problem(HttpStatus.NOT_FOUND, "Esa dirección no existe."), headers, status, request);
    }

    private static ProblemDetail problem(HttpStatus status, String detail) {
        return ProblemDetail.forStatusAndDetail(status, detail);
    }
}
