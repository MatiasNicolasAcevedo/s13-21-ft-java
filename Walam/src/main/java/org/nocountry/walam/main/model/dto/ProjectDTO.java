package org.nocountry.walam.main.model.dto;

import org.nocountry.walam.main.model.entity.Project;

import java.math.BigDecimal;

/** {@code unitCost}: cuánto dinero equivale, a modo de ilustración, a una {@code unitSingular}. */
public record ProjectDTO(String slug, String name, String place, String description,
                         BigDecimal unitCost, String unitSingular, String unitPlural) {

    public static ProjectDTO from(Project p) {
        return new ProjectDTO(p.getSlug(), p.getName(), p.getPlace(), p.getDescription(),
                p.getUnitCost(), p.getUnitSingular(), p.getUnitPlural());
    }
}
