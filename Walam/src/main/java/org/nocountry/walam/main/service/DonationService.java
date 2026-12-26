package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.dto.ImpactDTO;
import org.nocountry.walam.main.model.dto.MovementDTO;
import org.nocountry.walam.main.model.dto.ProjectDTO;

import java.math.BigDecimal;
import java.util.List;

public interface DonationService {
    List<ProjectDTO> getProjects();
    MovementDTO donate(String username, String project, BigDecimal amount, String key);
    ImpactDTO getImpact(String username);
}
