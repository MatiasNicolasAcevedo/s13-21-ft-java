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
     * Bloquea la cuenta del usuario y la {@code otherId}, siempre en orden de id: así dos transferencias
     * cruzadas esperan su turno en vez de trabarse.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select a from Account a
            where a.user.username = :username or a.id = :otherId
            order by a.id""")
    List<Account> lockForTransfer(String username, Integer otherId);

    /** Alias, CVU o número de cuenta, sin distinguir mayúsculas. */
    @Query("""
            select new org.nocountry.walam.main.model.repository.RecipientView(a.id, u.firstName, u.lastName, u.alias)
            from User u join u.account a
            where u.alias = lower(:query) or a.cvu = :query or a.numberAccount = upper(:query)""")
    Optional<RecipientView> findRecipient(String query);
}
