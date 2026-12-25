package org.nocountry.walam.main.model.repository;

import org.nocountry.walam.main.model.entity.User;

/** Cuenta de destino. Es una proyección y no una entidad para que el saldo se lea recién con la cuenta bloqueada. */
public record RecipientView(Integer accountId, String firstName, String lastName, String alias) {

    public String name() {
        return User.displayName(firstName, lastName, alias);
    }
}
