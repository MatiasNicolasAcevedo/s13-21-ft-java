package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.PageDTO;
import org.nocountry.walam.main.model.dto.RecipientDTO;
import org.nocountry.walam.main.model.dto.SummaryDTO;

import java.math.BigDecimal;
import java.time.YearMonth;

/**
 * Movimientos de la cuenta de {@code username}. Las operaciones que mueven dinero reciben una clave:
 * repetir la misma operación con la misma clave devuelve el comprobante original, sin mover nada.
 */
public interface MovementService {
    MovementDTO topUp(String username, BigDecimal amount, String entity, String key);
    MovementDTO withdraw(String username, BigDecimal amount, String entity, String key);
    MovementDTO transfer(String username, String to, BigDecimal amount, String note, String key);
    RecipientDTO findRecipient(String query);
    MovementDTO getMovement(String username, String receipt);
    PageDTO<MovementDTO> search(String username, MovementFilter filter, int page, int size);
    /** @param month {@code null}: el mes actual */
    SummaryDTO summary(String username, YearMonth month);
}
