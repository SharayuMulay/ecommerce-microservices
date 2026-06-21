package com.shopflow.common.events;
public final class KafkaTopics {
    public static final String ORDER_PLACED       = "order.placed";
    public static final String ORDER_CONFIRMED    = "order.confirmed";
    public static final String ORDER_CANCELLED    = "order.cancelled";
    public static final String ORDER_SHIPPED      = "order.shipped";
    public static final String PAYMENT_PROCESSED  = "payment.processed";
    public static final String PAYMENT_FAILED     = "payment.failed";
    public static final String INVENTORY_RESERVED = "inventory.reserved";
    public static final String INVENTORY_FAILED   = "inventory.failed";
    public static final String USER_REGISTERED    = "user.registered";
    private KafkaTopics() {}
}
