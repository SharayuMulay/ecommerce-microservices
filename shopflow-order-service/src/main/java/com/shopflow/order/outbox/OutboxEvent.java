package com.shopflow.order.outbox;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

/**
 * OUTBOX PATTERN: Events written here IN SAME TRANSACTION as business data.
 * A scheduler polls and publishes to Kafka - guarantees zero message loss.
 */
@Entity @Table(name = "outbox_events") @Data @Builder @NoArgsConstructor @AllArgsConstructor
public class OutboxEvent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String aggregateId;
    @Column(nullable = false) private String aggregateType;
    @Column(nullable = false) private String eventType;
    @Column(nullable = false) private String topic;
    @Column(nullable = false, columnDefinition = "TEXT") private String payload;
    @Enumerated(EnumType.STRING) @Builder.Default private OutboxStatus status = OutboxStatus.PENDING;
    @Builder.Default private int retryCount = 0;
    private String errorMessage;
    @CreationTimestamp private LocalDateTime createdAt;
    private LocalDateTime processedAt;
    public enum OutboxStatus { PENDING, PUBLISHED, FAILED }
}
