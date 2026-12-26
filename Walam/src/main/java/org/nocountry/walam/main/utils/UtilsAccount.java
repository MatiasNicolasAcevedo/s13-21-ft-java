package org.nocountry.walam.main.utils;

import static org.nocountry.walam.main.utils.RandomText.digits;

public final class UtilsAccount {

    /** Prefijo inventado: con el largo de un CVU real, pero de una billetera que no existe. */
    private static final String CVU_PREFIX = "0000000";
    private static final int CVU_LENGTH = 22;

    private UtilsAccount() {
    }

    public static String generateAccountNumber() {
        return "WL" + digits(8);
    }

    public static String generateCvu() {
        return CVU_PREFIX + digits(CVU_LENGTH - CVU_PREFIX.length());
    }
}
