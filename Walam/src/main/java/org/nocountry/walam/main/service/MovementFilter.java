package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.entity.enums.MovementType;

import java.time.LocalDate;
import java.util.List;

/** Filtros del historial. Los que faltan son {@code null}; {@code from} y {@code to} incluyen ese día. */
public record MovementFilter(List<MovementType> types, String text, LocalDate from, LocalDate to) {
}
