package com.shopflow.order.model;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Entity @Table(name = "orders") @Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Order {
    @Id @Column(length = 36) @Builder.Default private String id = UUID.randomUUID().toString();
    @Column(nullable = false, length = 36) private String userId;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default private List<OrderItem> items = new ArrayList<>();
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal totalAmount;
    @Column(columnDefinition = "TEXT") private String shippingAddress;
    @Enumerated(EnumType.STRING) @Column(nullable = false) @Builder.Default
    private OrderStatus status = OrderStatus.PENDING;
    private String paymentId;
    private String trackingNumber;
    private String failureReason;
    @CreationTimestamp private LocalDateTime createdAt;
    @UpdateTimestamp private LocalDateTime updatedAt;

    public enum OrderStatus {
        PENDING, INVENTORY_CHECKING, INVENTORY_RESERVED, PAYMENT_PROCESSING,
        PAYMENT_COMPLETED, CONFIRMED, SHIPPED, DELIVERED, CANCELLED, REFUNDED
    }
}
