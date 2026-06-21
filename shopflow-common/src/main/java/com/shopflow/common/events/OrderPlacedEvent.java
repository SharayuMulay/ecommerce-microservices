package com.shopflow.common.events;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class OrderPlacedEvent {
    private String eventId;
    private String orderId;
    private String userId;
    private List<OrderItem> items;
    private BigDecimal totalAmount;
    private String shippingAddress;
    private LocalDateTime occurredAt;

    public static OrderPlacedEvent of(String orderId, String userId,
            List<OrderItem> items, BigDecimal total, String address) {
        return OrderPlacedEvent.builder()
                .eventId(UUID.randomUUID().toString())
                .orderId(orderId).userId(userId).items(items)
                .totalAmount(total).shippingAddress(address)
                .occurredAt(LocalDateTime.now()).build();
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class OrderItem {
        private String productId;
        private String productName;
        private int quantity;
        private BigDecimal price;
    }
}
