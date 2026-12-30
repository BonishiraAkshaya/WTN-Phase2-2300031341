
package com.wtn.student.kafka;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import com.wtn.student.model.Student;

@Service
public class StudentEventProducer {

    private static final String TOPIC = "student-events";

    private final KafkaTemplate<String, String> kafkaTemplate;

    public StudentEventProducer(
            KafkaTemplate<String, String> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishStudentEvent(Student student) {

        String message = "STUDENT_REGISTERED"
                + " | Student ID: " + student.getStudentId()
                + " | Name: " + student.getStudentName();

        kafkaTemplate.send(
                TOPIC,
                String.valueOf(student.getStudentId()),
                message
        ).whenComplete((result, exception) -> {

            if (exception == null) {
                System.out.println("Kafka Event Published: " + message);
            } else {
                System.err.println("Kafka Publishing Failed: "
                        + exception.getMessage());
            }
        });
    }
}
