package org.nocountry.walam.main.model.repository;

import org.nocountry.walam.main.model.entity.PaymentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface PaymentRequestRepository extends JpaRepository<PaymentRequest, Long> {
    Optional<PaymentRequest> findByCode(String code);

    /** Solo el id de la cuenta: el cobro se lee recién con las cuentas bloqueadas. */
    @Query("select p.account.id from PaymentRequest p where p.code = :code")
    Optional<Integer> findAccountIdByCode(String code);
}
