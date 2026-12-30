package com.agriconnect.notification.service;

import com.agriconnect.notification.dto.NotificationResponse;
import com.agriconnect.notification.entity.Notification;
import com.agriconnect.notification.repository.NotificationRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void createIdempotent(
            String eventKey,
            Long recipientUserId,
            String recipientRole,
            String type,
            String title,
            String message,
            String referenceType,
            String referenceId
    ) {
        if (recipientUserId == null || repository.existsByEventId(eventKey)) {
            return;
        }
        Notification n = new Notification();
        n.setEventId(eventKey);
        n.setRecipientUserId(recipientUserId);
        n.setRecipientRole(recipientRole);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setReferenceType(referenceType);
        n.setReferenceId(referenceId);
        try {
            repository.save(n);
        } catch (DataIntegrityViolationException ignored) {
            // Duplicate event skipped
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> listMine(Long userId) {
        return repository.findTop50ByRecipientUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long userId) {
        return repository.countByRecipientUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markRead(Long id, Long userId) {
        Notification n = repository.findByIdAndRecipientUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found."));
        n.setRead(true);
        return toResponse(repository.save(n));
    }

    @Transactional
    public int markAllRead(Long userId) {
        return repository.markAllReadForUser(userId);
    }

    @Transactional
    public void deleteOne(Long id, Long userId) {
        Notification n = repository.findByIdAndRecipientUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found."));
        repository.delete(n);
    }

    @Transactional
    public int clearAll(Long userId) {
        return repository.deleteAllByRecipientUserId(userId);
    }

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(), n.getType(), n.getTitle(), n.getMessage(),
                n.getReferenceType(), n.getReferenceId(), n.isRead(), n.getCreatedAt());
    }
}
