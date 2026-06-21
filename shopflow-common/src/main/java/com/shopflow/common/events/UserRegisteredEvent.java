package com.shopflow.common.events;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserRegisteredEvent {
    private String eventId;
    private String userId;
    private String email;
    private String fullName;
    private LocalDateTime occurredAt;

    public static UserRegisteredEvent of(String userId, String email, String fullName) {
        return UserRegisteredEvent.builder().eventId(UUID.randomUUID().toString())
                .userId(userId).email(email).fullName(fullName)
                .occurredAt(LocalDateTime.now()).build();
    }
}
