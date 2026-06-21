package com.shopflow.order.model;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data public class CreateOrderRequest {
    @NotEmpty private List<OrderItemRequest> items;
    @NotBlank private String shippingAddress;

    @Data public static class OrderItemRequest {
        @NotBlank private String productId;
        private String productName;
        @Positive private int quantity;
        private BigDecimal price;
    }
}
