package org.nocountry.walam.main.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.model.dto.ImpactDTO;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.ProjectDTO;
import org.nocountry.walam.main.service.DonationService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Donaciones a proyectos ambientales ficticios. */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class DonationController {

    private final DonationService donationService;

    @GetMapping("/projects")
    public List<ProjectDTO> getProjects() {
        return donationService.getProjects();
    }

    @PostMapping("/movements/donation")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementDTO donate(@Valid @RequestBody DonationRequest request,
                              @RequestHeader("Idempotency-Key") @Size(min = 8, max = 64) String key, Authentication authentication) {
        return donationService.donate(authentication.getName(), request.project(), request.amount(), key);
    }

    @GetMapping("/impact")
    public ImpactDTO getImpact(Authentication authentication) {
        return donationService.getImpact(authentication.getName());
    }
}
