package com.shopflow.order.outbox;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j @Component @RequiredArgsConstructor
public class OutboxEventPublisher {
    private final OutboxEventRepository repo;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private static final int MAX_RETRIES = 3;

    @Scheduled(fixedDelay = 5000)
    @Transactional
    public void publishPendingEvents() {
        List<OutboxEvent> pending = repo.findByStatusAndRetryCountLessThan(OutboxEvent.OutboxStatus.PENDING, MAX_RETRIES);
        for (OutboxEvent event : pending) {
            try {
                Object payload = objectMapper.readValue(event.getPayload(), Object.class);
                kafkaTemplate.send(event.getTopic(), event.getAggregateId(), payload)
                    .whenComplete((r, ex) -> {
                        if (ex == null) { event.setStatus(OutboxEvent.OutboxStatus.PUBLISHED); event.setProcessedAt(LocalDateTime.now()); }
                        else { event.setRetryCount(event.getRetryCount() + 1); event.setErrorMessage(ex.getMessage()); }
                        repo.save(event);
                    });
            } catch (Exception e) {
                event.setRetryCount(event.getRetryCount() + 1); event.setErrorMessage(e.getMessage());
                if (event.getRetryCount() >= MAX_RETRIES) { event.setStatus(OutboxEvent.OutboxStatus.FAILED); log.error("Outbox event {} permanently failed", event.getId()); }
                repo.save(event);
            }
        }
    }
}
