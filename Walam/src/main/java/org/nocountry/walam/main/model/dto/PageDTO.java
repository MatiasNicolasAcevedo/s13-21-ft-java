package org.nocountry.walam.main.model.dto;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/** Una página de resultados. {@code page} empieza en 0. */
public record PageDTO<T>(List<T> items, int page, int totalPages, long totalItems) {

    public static <E, T> PageDTO<T> from(Page<E> page, Function<E, T> toItem) {
        return new PageDTO<>(page.map(toItem).getContent(), page.getNumber(), page.getTotalPages(), page.getTotalElements());
    }
}
