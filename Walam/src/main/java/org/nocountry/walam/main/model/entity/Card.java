package org.nocountry.walam.main.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

/** Tarjeta virtual de demostración: no paga nada. */
@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(name = "cards")
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "card_number", nullable = false, unique = true, length = 16)
    private String cardNumber;

    @Column(nullable = false, length = 3)
    private String cvv;

    @Column(name = "creation_date", nullable = false)
    private LocalDate creationDate;

    @Column(name = "expiration_date", nullable = false)
    private LocalDate expirationDate;

    /** {@code false}: pausada por su dueño. */
    @Setter
    @Column(nullable = false)
    private boolean active;
}
