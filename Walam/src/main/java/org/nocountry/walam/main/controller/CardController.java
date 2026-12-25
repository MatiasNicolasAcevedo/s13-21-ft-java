package org.nocountry.walam.main.controller;

import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.service.CardService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    @PostMapping("/card/create")
    public String createCard(Authentication authentication) {
        cardService.createCard(authentication.getName());
        return "Card created";
    }
}
