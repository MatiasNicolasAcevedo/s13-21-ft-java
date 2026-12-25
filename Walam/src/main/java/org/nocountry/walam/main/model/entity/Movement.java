package org.nocountry.walam.main.model.entity;

import org.nocountry.walam.main.model.entity.enums.MovementType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

/** Lo que entró o salió de una cuenta. No se modifica después de creado. */
@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(name = "movement")
public class Movement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "account", nullable = false)
    private Account account;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MovementType type;

    /** Siempre positivo: si suma o resta lo dice {@link MovementType#isIncome()}. */
    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    /** Nombre de la otra parte al momento de operar. */
    @Column(nullable = false, length = 60)
    private String counterparty;

    /** Solo si la otra parte tiene cuenta en EcoPay. */
    @Column(name = "counterparty_alias", length = 25)
    private String counterpartyAlias;

    @Column(length = 80)
    private String note;

    /** Solo en las donaciones. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project")
    private Project project;

    /** El cobro con QR que se pagó, si vino de uno. */
    @Column(name = "payment_request")
    private Long paymentRequest;

    /** Número de comprobante. Los dos lados de una transferencia tienen el mismo. */
    @Column(nullable = false, length = 12)
    private String receipt;

    /** Clave que mandó quien inició la operación. Repetirla no vuelve a mover el dinero. */
    @Column(name = "idempotency_key", length = 64)
    private String idempotencyKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
}
