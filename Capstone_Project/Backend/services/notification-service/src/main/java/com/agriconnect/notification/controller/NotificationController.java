package com.agriconnect.notification.controller;

import com.agriconnect.notification.dto.NotificationResponse;
import com.agriconnect.notification.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications", description = "In-app notifications for order, payment, delivery, and stock alerts")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping("/mine")
    @Operation(summary = "List recent notifications for the authenticated user")
    public ResponseEntity<List<NotificationResponse>> listMine(Authentication auth) {
        return ResponseEntity.ok(service.listMine((Long) auth.getPrincipal()));
    }

    @GetMapping("/mine/unread-count")
    @Operation(summary = "Get unread notification count")
    public ResponseEntity<Map<String, Long>> unreadCount(Authentication auth) {
        return ResponseEntity.ok(Map.of("unreadCount", service.unreadCount((Long) auth.getPrincipal())));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<NotificationResponse> markRead(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(service.markRead(id, (Long) auth.getPrincipal()));
    }

    @PatchMapping("/mine/read-all")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<Map<String, Integer>> markAllRead(Authentication auth) {
        return ResponseEntity.ok(Map.of("updated", service.markAllRead((Long) auth.getPrincipal())));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an individual notification owned by the authenticated user")
    public ResponseEntity<Map<String, Integer>> deleteOne(@PathVariable Long id, Authentication auth) {
        service.deleteOne(id, (Long) auth.getPrincipal());
        return ResponseEntity.ok(Map.of("deleted", 1));
    }

    @DeleteMapping("/mine")
    @Operation(summary = "Clear all notifications for the authenticated user")
    public ResponseEntity<Map<String, Integer>> clearAll(Authentication auth) {
        return ResponseEntity.ok(Map.of("deleted", service.clearAll((Long) auth.getPrincipal())));
    }
}
