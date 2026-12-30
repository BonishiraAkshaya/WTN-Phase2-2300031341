package com.wtn.student.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.wtn.student.model.Marks;

public interface MarksRepository
        extends JpaRepository<Marks, Integer> {
}