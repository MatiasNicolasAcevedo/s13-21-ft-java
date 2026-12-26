package org.nocountry.walam.main.service.impl;

import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.common.error.NotFoundException;
import org.nocountry.walam.main.model.dto.ImpactDTO;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.ProjectDTO;
import org.nocountry.walam.main.model.entity.Project;
import org.nocountry.walam.main.model.entity.enums.MovementType;
import org.nocountry.walam.main.model.repository.MovementRepository;
import org.nocountry.walam.main.model.repository.ProjectRepository;
import org.nocountry.walam.main.service.DonationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class DonationServiceImpl implements DonationService {

    private final ProjectRepository projectRepository;
    private final MovementRepository movementRepository;
    private final Ledger ledger;

    @Override
    public List<ProjectDTO> getProjects() {
        return projectRepository.findAllByOrderById().stream().map(ProjectDTO::from).toList();
    }

    @Override
    @Transactional
    public MovementDTO donate(String username, String slug, BigDecimal amount, String key) {
        Project project = projectRepository.findBySlug(slug)
                .orElseThrow(() -> new NotFoundException("No encontramos ese proyecto."));
        return ledger.record(Ledger.movement(ledger.lock(username), MovementType.DONATION, amount)
                .counterparty(project.getName()).project(project).idempotencyKey(key).build());
    }

    @Override
    public ImpactDTO getImpact(String username) {
        return ImpactDTO.of(movementRepository.impactByProject(username));
    }
}
