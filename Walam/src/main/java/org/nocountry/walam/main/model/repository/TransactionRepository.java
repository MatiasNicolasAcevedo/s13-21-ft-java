package org.nocountry.walam.main.model.repository;

import org.nocountry.walam.main.model.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Integer> {
    Optional<Transaction> findByIdAndAccountUserUsername(Integer id, String username);

    // Otras consultas personalizadas si es necesario.
}
