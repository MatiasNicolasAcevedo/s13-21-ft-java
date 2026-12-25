package org.nocountry.walam.main.model.dto;

import org.nocountry.walam.main.model.entity.enums.MovementType;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;

/** Cuánto entró y salió en un mes, y en qué. */
public record SummaryDTO(YearMonth month, BigDecimal income, BigDecimal expense, List<TypeTotal> byType) {

    public record TypeTotal(MovementType type, BigDecimal total, long count) {
    }

    public static SummaryDTO of(YearMonth month, List<TypeTotal> byType) {
        return new SummaryDTO(month, total(byType, true), total(byType, false), byType);
    }

    private static BigDecimal total(List<TypeTotal> byType, boolean income) {
        return byType.stream()
                .filter(t -> t.type().isIncome() == income)
                .map(TypeTotal::total)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
