package com.shopflow.common.events;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PaymentProcessedEvent {
    private String eventId;
    private String orderId;
    private String userId;
    private String paymentId;
    private BigDecimal amount;
    private String status;
    private String failureReason;
    private LocalDateTime occurredAt;

    public static PaymentProcessedEvent success(String orderId, String userId, String paymentId, BigDecimal amount) {
        return PaymentProcessedEvent.builder().eventId(UUID.randomUUID().toString())
                .orderId(orderId).userId(userId).paymentId(paymentId).amount(amount)
                .status("SUCCESS").occurredAt(LocalDateTime.now()).build();
    }
    public static PaymentProcessedEvent failed(String orderId, String userId, String reason) {
        return PaymentProcessedEvent.builder().eventId(UUID.randomUUID().toString())
                .orderId(orderId).userId(userId).status("FAILED")
                .failureReason(reason).occurredAt(LocalDateTime.now()).build();
    }
}
