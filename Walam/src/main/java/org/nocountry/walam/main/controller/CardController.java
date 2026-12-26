package org.nocountry.walam.main.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.model.dto.CardDTO;
import org.nocountry.walam.main.service.CardService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/** Tarjeta virtual del usuario con sesión. Su resumen también viene en {@code GET /me}. */
@RestController
@RequestMapping("/api/v1/card")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    /** Pedirla de nuevo devuelve la misma. */
    @PostMapping
    public CardDTO request(Authentication authentication) {
        return cardService.request(authentication.getName());
    }

    @GetMapping("/secrets")
    public CardDTO.Secrets getSecrets(Authentication authentication) {
        return cardService.getSecrets(authentication.getName());
    }

    @PatchMapping
    public CardDTO setActive(@Valid @RequestBody CardStateRequest request, Authentication authentication) {
        return cardService.setActive(authentication.getName(), request.active());
    }
}
