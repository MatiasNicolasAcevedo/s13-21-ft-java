package org.nocountry.walam.main.model.dto;

import org.nocountry.walam.main.model.entity.Project;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/** Lo donado por una persona y su equivalencia ilustrativa. */
public record ImpactDTO(BigDecimal total, List<ProjectImpact> projects) {

    /** {@code units}: unidades completas. */
    public record ProjectImpact(String slug, String name, BigDecimal total, long donations, long units, String unit) {
        public ProjectImpact(Project project, BigDecimal total, long donations) {
            this(project, total, donations, total.divide(project.getUnitCost(), 0, RoundingMode.DOWN).longValueExact());
        }

        private ProjectImpact(Project project, BigDecimal total, long donations, long units) {
            this(project.getSlug(), project.getName(), total, donations, units,
                    units == 1 ? project.getUnitSingular() : project.getUnitPlural());
        }
    }

    public static ImpactDTO of(List<ProjectImpact> projects) {
        return new ImpactDTO(projects.stream().map(ProjectImpact::total).reduce(BigDecimal.ZERO, BigDecimal::add), projects);
    }
}
