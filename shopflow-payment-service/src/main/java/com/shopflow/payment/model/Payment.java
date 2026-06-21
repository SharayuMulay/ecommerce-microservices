package com.shopflow.payment.model;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name = "payments") @Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Payment {
    @Id @Column(length = 36) @Builder.Default private String id = UUID.randomUUID().toString();
    @Column(nullable = false, length = 36) private String orderId;
    @Column(nullable = false, length = 36) private String userId;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal amount;
    @Enumerated(EnumType.STRING) @Builder.Default private PaymentStatus status = PaymentStatus.PENDING;
    private String gatewayTransactionId;
    private String failureReason;
    @Enumerated(EnumType.STRING) @Builder.Default private PaymentMethod paymentMethod = PaymentMethod.CARD;
    @CreationTimestamp private LocalDateTime createdAt;
    private LocalDateTime processedAt;
    public enum PaymentStatus { PENDING, SUCCESS, FAILED, REFUNDED }
    public enum PaymentMethod  { CARD, UPI, NET_BANKING, WALLET }
}
