package com.shopflow.common.events;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class InventoryReservedEvent {
    private String eventId;
    private String orderId;
    private List<ReservationDetail> reservations;
    private boolean success;
    private String failureReason;
    private LocalDateTime occurredAt;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ReservationDetail {
        private String productId;
        private int quantity;
        private boolean reserved;
    }
}
