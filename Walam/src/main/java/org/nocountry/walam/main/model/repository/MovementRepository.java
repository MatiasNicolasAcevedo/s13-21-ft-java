package org.nocountry.walam.main.model.repository;

import org.nocountry.walam.main.model.dto.ImpactDTO.ProjectImpact;
import org.nocountry.walam.main.model.dto.SummaryDTO.TypeTotal;
import org.nocountry.walam.main.model.entity.Account;
import org.nocountry.walam.main.model.entity.Movement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface MovementRepository extends JpaRepository<Movement, Long>, JpaSpecificationExecutor<Movement> {

    Optional<Movement> findByAccountAndIdempotencyKey(Account account, String idempotencyKey);

    Optional<Movement> findByReceiptAndAccountUserUsername(String receipt, String username);

    @Query("""
            select new org.nocountry.walam.main.model.dto.SummaryDTO$TypeTotal(m.type, sum(m.amount), count(m))
            from Movement m
            where m.account.user.username = :username and m.createdAt >= :from and m.createdAt < :to
            group by m.type
            order by sum(m.amount) desc, m.type""")
    List<TypeTotal> totalsByType(String username, Instant from, Instant to);

    @Query("""
            select new org.nocountry.walam.main.model.dto.ImpactDTO$ProjectImpact(p, sum(m.amount), count(m))
            from Movement m join m.project p
            where m.account.user.username = :username
            group by p
            order by sum(m.amount) desc, p.id""")
    List<ProjectImpact> impactByProject(String username);
}
