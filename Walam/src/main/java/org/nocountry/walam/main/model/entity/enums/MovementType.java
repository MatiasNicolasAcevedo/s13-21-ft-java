package org.nocountry.walam.main.model.entity.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum MovementType {
    TOP_UP(true),
    WITHDRAWAL(false),
    TRANSFER_OUT(false),
    TRANSFER_IN(true),
    DONATION(false),
    QR_PAYMENT(false),
    QR_COLLECTION(true);

    /** Suma al saldo ({@code true}) o resta. */
    private final boolean income;
}
