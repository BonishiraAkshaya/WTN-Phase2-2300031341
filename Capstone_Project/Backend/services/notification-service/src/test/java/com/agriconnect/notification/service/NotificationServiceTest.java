package com.agriconnect.notification.service;

import com.agriconnect.notification.entity.Notification;
import com.agriconnect.notification.repository.NotificationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepository repository;

    @InjectMocks
    private NotificationService service;

    @Test
    void createIdempotentSkipsDuplicateEventKey() {
        when(repository.existsByEventId("evt-1:cust")).thenReturn(true);
        service.createIdempotent("evt-1:cust", 5L, "CUSTOMER", "ORDER_CREATED", "Title", "Msg", "ORDER", "1");
        verify(repository, never()).save(any());
    }

    @Test
    void markReadUpdatesOwnedNotification() {
        Notification n = new Notification();
        n.setRecipientUserId(5L);
        n.setType("ORDER_CREATED");
        n.setTitle("Order Placed");
        n.setMessage("Details");
        n.setEventId("evt-2");

        when(repository.findByIdAndRecipientUserId(10L, 5L)).thenReturn(Optional.of(n));
        when(repository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        var res = service.markRead(10L, 5L);
        assertTrue(res.read());
    }

    @Test
    void deleteOneDeletesOwnedNotificationAndRejectsNonOwner() {
        Notification n = new Notification();
        n.setRecipientUserId(5L);
        when(repository.findByIdAndRecipientUserId(10L, 5L)).thenReturn(Optional.of(n));
        when(repository.findByIdAndRecipientUserId(10L, 99L)).thenReturn(Optional.empty());

        service.deleteOne(10L, 5L);
        verify(repository).delete(n);

        assertThrows(org.springframework.web.server.ResponseStatusException.class,
                () -> service.deleteOne(10L, 99L));
    }

    @Test
    void clearAllDeletesOnlyCurrentUsersNotifications() {
        when(repository.deleteAllByRecipientUserId(5L)).thenReturn(4);
        int deleted = service.clearAll(5L);
        assertEquals(4, deleted);
        verify(repository).deleteAllByRecipientUserId(5L);
    }
}
