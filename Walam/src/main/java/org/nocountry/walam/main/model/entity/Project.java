package org.nocountry.walam.main.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/** Proyecto ambiental ficticio. Se cargan con una migración. */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "project")
public class Project {

    @Id
    private Integer id;

    @Column(nullable = false, unique = true, length = 40)
    private String slug;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(nullable = false, length = 60)
    private String place;

    @Column(nullable = false, length = 300)
    private String description;

    /** Cuánto dinero equivale a una unidad de impacto. Es una ilustración, no una medición. */
    @Column(name = "unit_cost", nullable = false, precision = 19, scale = 2)
    private BigDecimal unitCost;

    @Column(name = "unit_singular", nullable = false, length = 60)
    private String unitSingular;

    @Column(name = "unit_plural", nullable = false, length = 60)
    private String unitPlural;
}
