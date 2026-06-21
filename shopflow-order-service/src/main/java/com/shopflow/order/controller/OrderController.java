package com.shopflow.order.controller;
import com.shopflow.common.dto.*;
import com.shopflow.order.model.*;
import com.shopflow.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j @RestController @RequestMapping("/api/orders") @RequiredArgsConstructor
@Tag(name = "Orders")
public class OrderController {
    private final OrderService orderService;
    private final Map<String, SseEmitter> emitters = new ConcurrentHashMap<>();

    @PostMapping
    public ResponseEntity<ApiResponse<Order>> placeOrder(
            @RequestHeader("X-User-Id") String userId,
            @Valid @RequestBody CreateOrderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Order placed", orderService.placeOrder(userId, req)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<Order>>> getMyOrders(
            @RequestHeader("X-User-Id") String userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getUserOrders(userId, page, size)));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<Order>> getOrder(
            @RequestHeader("X-User-Id") String userId, @PathVariable String orderId) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getOrderByIdForUser(orderId, userId)));
    }

    /** REAL-TIME tracking via Server-Sent Events — React subscribes here */
    @GetMapping(value = "/{orderId}/track", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Subscribe to real-time order tracking via SSE")
    public SseEmitter trackOrder(@PathVariable String orderId, @RequestHeader("X-User-Id") String userId) {
        SseEmitter emitter = new SseEmitter(300_000L);
        Order order = orderService.getOrderByIdForUser(orderId, userId);
        emitters.put(orderId, emitter);
        emitter.onCompletion(() -> emitters.remove(orderId));
        emitter.onTimeout(() -> emitters.remove(orderId));
        try {
            emitter.send(SseEmitter.event().name("order-status")
                    .data(Map.of("orderId", orderId, "status", order.getStatus())));
        } catch (IOException e) { emitter.completeWithError(e); }
        return emitter;
    }

    public void pushStatusUpdate(String orderId, Order.OrderStatus status) {
        SseEmitter emitter = emitters.get(orderId);
        if (emitter == null) return;
        try {
            emitter.send(SseEmitter.event().name("order-status")
                    .data(Map.of("orderId", orderId, "status", status)));
            if (status == Order.OrderStatus.DELIVERED || status == Order.OrderStatus.CANCELLED)
                emitter.complete();
        } catch (IOException e) { emitter.completeWithError(e); }
    }

    @PatchMapping("/{orderId}/ship")
    @Operation(summary = "Mark order as shipped (Admin)")
    public ResponseEntity<ApiResponse<Order>> shipOrder(
            @PathVariable String orderId, @RequestParam String trackingNumber) {
        Order order = orderService.shipOrder(orderId, trackingNumber);
        pushStatusUpdate(orderId, order.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Shipped", order));
    }
}
