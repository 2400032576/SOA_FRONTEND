package com.quickbite.auth;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final Map<String, User> users = new ConcurrentHashMap<>();
    private final String jwtSecret;
    private final ObjectMapper objectMapper;

    public AuthController(@Value("${quickbite.jwt-secret}") String jwtSecret, ObjectMapper objectMapper) {
        this.jwtSecret = jwtSecret;
        this.objectMapper = objectMapper;
        addDemoUser("usr-c-001", "Alex Johnson", "alex.consumer@quickbite.com", "CUSTOMER", null);
        addDemoUser("usr-r-001", "Chef Marco Rossi", "marco.chef@bellanapoli.com", "RESTAURANT_OPERATOR", "rest-002");
        addDemoUser("usr-r-002", "David Miller (FlameGrill)", "david@flamegrill.com", "RESTAURANT_OPERATOR", "rest-001");
        addDemoUser("usr-a-001", "Sarah Connor", "sarah.admin@quickbite.com", "ADMIN", null);
        addDemoUser("usr-d-001", "Mateo Rossi", "mateo.rider@quickbite.com", "DELIVERY_PARTNER", null);
    }

    @PostMapping("/register")
    public User register(@RequestBody Registration request) {
        String email = request.email().trim().toLowerCase();
        if (email.isBlank() || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name and email are required");
        }
        if (users.containsKey(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        String id = "usr-" + UUID.randomUUID().toString().substring(0, 8);
        User user = createUser(id, request.name().trim(), email, request.role(), request.restaurantId());
        users.put(email, user);
        return user;
    }

    @PostMapping("/login")
    public User login(@RequestBody Login request) {
        User user = users.get(request.email().trim().toLowerCase());
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found");
        }
        return createUser(user.userId(), user.name(), user.email(), user.role(), user.restaurantId());
    }

    private void addDemoUser(String id, String name, String email, String role, String restaurantId) {
        users.put(email, createUser(id, name, email, role, restaurantId));
    }

    private User createUser(String id, String name, String email, String role, String restaurantId) {
        long issuedAt = Instant.now().getEpochSecond();
        String header = encode("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
        Map<String, Object> claims = new LinkedHashMap<>();
        claims.put("sub", id);
        claims.put("email", email);
        claims.put("name", name);
        claims.put("role", role);
        claims.put("iat", issuedAt);
        claims.put("exp", issuedAt + 86400);
        claims.put("iss", "quickbite-auth-service");
        if (restaurantId != null) claims.put("restaurant_id", restaurantId);
        String payload;
        try {
            payload = Base64.getUrlEncoder().withoutPadding().encodeToString(objectMapper.writeValueAsBytes(claims));
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialize authentication token", exception);
        }
        String unsigned = header + "." + payload;
        return new User(id, name, email, role, restaurantId, unsigned + "." + sign(unsigned));
    }

    private String encode(String value) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private String sign(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new IllegalStateException("Could not issue authentication token", exception);
        }
    }

    public record Registration(String name, String email, String role, String restaurantId) {}
    public record Login(String email) {}
    public record User(
            @JsonProperty("user_id") String userId,
            String name,
            String email,
            String role,
            @JsonProperty("restaurant_id") String restaurantId,
            String token) {}
}