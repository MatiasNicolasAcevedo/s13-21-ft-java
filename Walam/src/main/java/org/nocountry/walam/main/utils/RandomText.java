package org.nocountry.walam.main.utils;

import java.security.SecureRandom;
import java.util.stream.Collectors;

/** Texto al azar que no se puede adivinar. */
public final class RandomText {

    /** Sin I, L, O ni U, que se confunden al leer un código en voz alta. */
    private static final String CODE_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    private static final String DIGITS = "0123456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private RandomText() {
    }

    public static String digits(int length) {
        return pick(DIGITS, length);
    }

    public static String code(int length) {
        return pick(CODE_ALPHABET, length);
    }

    private static String pick(String alphabet, int length) {
        return RANDOM.ints(length, 0, alphabet.length())
                .mapToObj(i -> String.valueOf(alphabet.charAt(i)))
                .collect(Collectors.joining());
    }
}
