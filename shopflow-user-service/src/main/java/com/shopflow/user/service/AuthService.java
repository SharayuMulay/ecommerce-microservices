package com.shopflow.user.service;
import com.shopflow.common.events.*;
import com.shopflow.common.exception.ShopFlowException;
import com.shopflow.user.model.*;
import com.shopflow.user.repository.*;
import com.shopflow.user.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j @Service @RequiredArgsConstructor @Transactional
public class AuthService {
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail()))
            throw ShopFlowException.conflict("Email already registered: " + req.getEmail());
        User user = userRepository.save(User.builder()
                .fullName(req.getFullName()).email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword())).build());
        log.info("New user registered: {}", user.getEmail());
        kafkaTemplate.send(KafkaTopics.USER_REGISTERED, user.getId(),
                UserRegisteredEvent.of(user.getId(), user.getEmail(), user.getFullName()));
        return buildAuthResponse(user);
    }

    public AuthResponse login(AuthRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> ShopFlowException.notFound("User"));
        refreshTokenRepository.deleteByUser(user);
        return buildAuthResponse(user);
    }

    public AuthResponse refreshToken(String refreshToken) {
        RefreshToken token = refreshTokenRepository.findByToken(refreshToken)
                .orElseThrow(() -> ShopFlowException.unauthorized("Invalid refresh token"));
        if (token.isRevoked() || token.getExpiryDate().isBefore(LocalDateTime.now()))
            throw ShopFlowException.unauthorized("Refresh token expired");
        token.setRevoked(true);
        refreshTokenRepository.save(token);
        return buildAuthResponse(token.getUser());
    }

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtService.generateToken(user);
        String rt = UUID.randomUUID().toString();
        refreshTokenRepository.save(RefreshToken.builder().token(rt).user(user)
                .expiryDate(LocalDateTime.now().plusDays(30)).build());
        return AuthResponse.builder().accessToken(accessToken).refreshToken(rt)
                .userId(user.getId()).email(user.getEmail())
                .fullName(user.getFullName()).role(user.getRole().name()).build();
    }
}
