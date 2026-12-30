
package com.wtn.marks.kafka;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class StudentEventConsumer {

    @KafkaListener(
        topics = "student-events",
        groupId = "marks-service-group"
    )
    public void consumeStudentEvent(String message) {

        System.out.println("Kafka Event Received: " + message);

    }
}
