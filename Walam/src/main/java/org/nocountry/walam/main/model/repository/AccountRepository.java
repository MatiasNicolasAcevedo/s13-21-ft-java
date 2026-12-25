package org.nocountry.walam.main.model.repository;

import jakarta.persistence.LockModeType;
import org.nocountry.walam.main.model.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Integer> {
    boolean existsByNumberAccount(String numberAccount);
    boolean existsByCvu(String cvu);

    /** Bloquea la cuenta del usuario hasta el final de la transacción: el saldo leído es el vigente. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Account a where a.user.username = :username")
    Optional<Account> lockByUsername(String username);

    /**
     * Bloquea la cuenta del usuario y la de destino, siempre en orden de id: así dos transferencias
     * cruzadas esperan su turno en vez de trabarse.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select a from Account a
            where a.user.username = :username or a.numberAccount = :numberAccount
            order by a.id""")
    List<Account> lockForTransfer(String username, String numberAccount);
}
