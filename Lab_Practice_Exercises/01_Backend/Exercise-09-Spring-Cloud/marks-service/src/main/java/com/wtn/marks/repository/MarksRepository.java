package com.wtn.marks.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.wtn.marks.model.Marks;

public interface MarksRepository
        extends JpaRepository<Marks, Integer> {
}