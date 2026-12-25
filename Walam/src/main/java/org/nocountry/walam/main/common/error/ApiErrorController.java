package org.nocountry.walam.main.common.error;

import jakarta.servlet.RequestDispatcher;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

/** Errores que ocurren antes de llegar a un controller, por ejemplo una dirección que rechaza el firewall. */
@RestController
public class ApiErrorController implements ErrorController {

    @RequestMapping("${server.error.path:/error}")
    ResponseEntity<ProblemDetail> error(
            @RequestAttribute(name = RequestDispatcher.ERROR_STATUS_CODE, required = false) Integer code,
            @RequestAttribute(name = RequestDispatcher.ERROR_REQUEST_URI, required = false) String path) {
        // Sin código es alguien que pidió /error a mano: esa dirección no existe.
        HttpStatus status = code == null ? HttpStatus.NOT_FOUND : HttpStatus.valueOf(code);
        ProblemDetail problem = ApiExceptionHandler.generic(status);
        if (path != null) {
            // Codificada: la dirección pudo ser rechazada justamente por tener caracteres inválidos.
            problem.setInstance(UriComponentsBuilder.newInstance().path(path).encode().build().toUri());
        }
        return ResponseEntity.status(status).body(problem);
    }
}
