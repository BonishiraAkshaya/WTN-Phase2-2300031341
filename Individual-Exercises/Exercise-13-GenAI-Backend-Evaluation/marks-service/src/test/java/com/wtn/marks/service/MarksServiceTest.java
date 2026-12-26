package com.wtn.marks.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.wtn.marks.model.Marks;
import com.wtn.marks.repository.MarksRepository;

@ExtendWith(MockitoExtension.class)
class MarksServiceTest {

    @Mock
    private MarksRepository marksRepository;

    @InjectMocks
    private MarksService marksService;

    @Test
    void testAddMarksSuccess() {

        Marks savedMarks = new Marks();
        savedMarks.setMarksId(1);
        savedMarks.setStudentId(1);
        savedMarks.setCourseId(1);
        savedMarks.setMarks(95.0);

        when(marksRepository.save(any(Marks.class)))
                .thenReturn(savedMarks);

        Marks result = marksService.addMarks(1, 1, 95.0);

        assertNotNull(result);
        assertEquals(1, result.getStudentId());
        assertEquals(1, result.getCourseId());
        assertEquals(95.0, result.getMarks());

        verify(marksRepository).save(argThat(mark ->
                mark.getStudentId() == 1
                && mark.getCourseId() == 1
                && mark.getMarks() == 95.0));
    }

    @Test
    void testMarksAboveMaximum() {

        assertThrows(IllegalArgumentException.class,
                () -> marksService.addMarks(1, 1, 110.0));

        verifyNoInteractions(marksRepository);
    }

    @Test
    void testNegativeMarks() {

        assertThrows(IllegalArgumentException.class,
                () -> marksService.addMarks(1, 1, -10.0));

        verifyNoInteractions(marksRepository);
    }

    @Test
    void testInvalidStudentId() {

        assertThrows(IllegalArgumentException.class,
                () -> marksService.addMarks(0, 1, 90.0));

        verifyNoInteractions(marksRepository);
    }

    @Test
    void testGetAllMarks() {

        Marks marks = new Marks();
        marks.setMarks(95.0);

        when(marksRepository.findAll())
                .thenReturn(List.of(marks));

        List<Marks> result = marksService.getAllMarks();

        assertEquals(1, result.size());
        assertEquals(95.0, result.get(0).getMarks());
    }

    @Test
    void testGetMarksByIdSuccess() {

        Marks marks = new Marks();
        marks.setMarksId(1);
        marks.setMarks(95.0);

        when(marksRepository.findById(1))
                .thenReturn(Optional.of(marks));

        Marks result = marksService.getMarksById(1);

        assertEquals(1, result.getMarksId());
        assertEquals(95.0, result.getMarks());
    }

    @Test
    void testGetMarksByIdNotFound() {

        when(marksRepository.findById(99))
                .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> marksService.getMarksById(99));
    }
}