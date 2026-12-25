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
import org.springframework.security.authentication.AuthenticationServiceException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** Todos los errores salen como application/problem+json, con un texto que se le puede mostrar al usuario. */
@Slf4j
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    private static final String UNIQUE_VIOLATION = "23505";
    private static final String INTERNAL_ERROR = "Algo salió mal de nuestro lado. Probá de nuevo en un rato.";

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

    /** Dos pedidos a la vez con el mismo dato único: la base rechaza el segundo. Cualquier otra causa es un dato inválido. */
    @ExceptionHandler
    ProblemDetail handle(DataIntegrityViolationException e) {
        log.warn("Restricción de la base: {}", e.getMostSpecificCause().getMessage());
        return e.getMostSpecificCause() instanceof SQLException sql && UNIQUE_VIOLATION.equals(sql.getSQLState())
                ? problem(HttpStatus.CONFLICT, "Alguno de los datos ya está en uso.")
                : problem(HttpStatus.BAD_REQUEST, "Alguno de los datos no es válido.");
    }

    /** No distingue usuario inexistente de clave incorrecta, para no revelar qué usuarios existen. */
    @ExceptionHandler
    ProblemDetail handle(AuthenticationException e) {
        return problem(HttpStatus.UNAUTHORIZED, e instanceof BadCredentialsException
                ? "Usuario o contraseña incorrectos."
                : "Iniciá sesión para continuar.");
    }

    /** No se pudo comprobar la clave, por ejemplo porque la base no responde: es una falla nuestra, no del usuario. */
    @ExceptionHandler
    ProblemDetail handle(AuthenticationServiceException e) {
        return handle((Exception) e);
    }

    @ExceptionHandler
    ProblemDetail handle(AccessDeniedException e) {
        return problem(HttpStatus.FORBIDDEN, "No tenés permiso para hacer esto.");
    }

    @ExceptionHandler
    ProblemDetail handle(Exception e) {
        log.error("Error no previsto", e);
        return problem(HttpStatus.INTERNAL_SERVER_ERROR, INTERNAL_ERROR);
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return handleExceptionInternal(e, invalidFields(e.getBindingResult().getFieldErrors()), headers, status, request);
    }

    /** Lo mismo, en los endpoints que también validan cabeceras o parámetros. Si el cuerpo está bien, el error es de ellos. */
    @Override
    protected ResponseEntity<Object> handleHandlerMethodValidationException(
            HandlerMethodValidationException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        List<FieldError> fields = e.getBeanResults().stream().flatMap(result -> result.getFieldErrors().stream()).toList();
        return handleExceptionInternal(
                e, fields.isEmpty() ? generic(status) : invalidFields(fields), headers, status, request);
    }

    private static ProblemDetail invalidFields(List<FieldError> fields) {
        Map<String, String> errors = new TreeMap<>();
        fields.forEach(f -> errors.putIfAbsent(f.getField(), f.getDefaultMessage()));
        ProblemDetail problem = problem(HttpStatus.BAD_REQUEST, "Revisá los datos marcados.");
        problem.setProperty("errors", errors);
        return problem;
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

    /** Los demás errores de Spring traen el texto en inglés: se cambia por uno para el usuario. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception e, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        boolean ownText = e instanceof MethodArgumentNotValidException
                || e instanceof HandlerMethodValidationException
                || e instanceof HttpMessageNotReadableException
                || e instanceof NoResourceFoundException;
        return super.handleExceptionInternal(e, ownText ? body : generic(status), headers, status, request);
    }

    static ProblemDetail generic(HttpStatusCode status) {
        return ProblemDetail.forStatusAndDetail(status, switch (status.value()) {
            case 404 -> "Esa dirección no existe.";
            case 405 -> "Esa operación no está disponible en esta dirección.";
            case 415 -> "Los datos tienen que enviarse como JSON.";
            default -> status.is5xxServerError() ? INTERNAL_ERROR : "El pedido no es válido.";
        });
    }

    private static ProblemDetail problem(HttpStatus status, String detail) {
        return ProblemDetail.forStatusAndDetail(status, detail);
    }
}
