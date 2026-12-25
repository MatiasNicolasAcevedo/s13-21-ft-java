package org.nocountry.walam.main.model.repository;

import org.nocountry.walam.main.model.entity.Card;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface CardRepository extends JpaRepository<Card, Integer> {
    boolean existsByCardNumber(String cardNumber);

    @Query("select u.card from User u where u.username = :username")
    Optional<Card> findByUsername(String username);
}
