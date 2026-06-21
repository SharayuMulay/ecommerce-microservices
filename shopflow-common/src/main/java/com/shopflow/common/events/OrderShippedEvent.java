package com.shopflow.common.events;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class OrderShippedEvent {
    private String eventId;
    private String orderId;
    private String userId;
    private String trackingNumber;
    private String carrier;
    private LocalDateTime shippedAt;
    private LocalDateTime estimatedDelivery;

    public static OrderShippedEvent of(String orderId, String userId, String tracking, String carrier) {
        return OrderShippedEvent.builder().eventId(UUID.randomUUID().toString())
                .orderId(orderId).userId(userId).trackingNumber(tracking).carrier(carrier)
                .shippedAt(LocalDateTime.now()).estimatedDelivery(LocalDateTime.now().plusDays(5)).build();
    }
}
