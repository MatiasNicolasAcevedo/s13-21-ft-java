package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.dto.CardDTO;

public interface CardService {
    CardDTO request(String username);
    CardDTO.Secrets getSecrets(String username);
    CardDTO setActive(String username, boolean active);
}
