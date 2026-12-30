package com.agriconnect.product.service;

import com.agriconnect.product.dto.CategoryRequest;
import com.agriconnect.product.dto.CategoryResponse;
import com.agriconnect.product.entity.Category;
import com.agriconnect.product.exception.ApiException;
import com.agriconnect.product.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class CategoryService {

    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listActive() {
        return repository.findByActiveTrueOrderByNameAsc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public CategoryResponse create(CategoryRequest req) {
        String name = req.name().trim();
        if (repository.existsByNameIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Category with this name already exists.");
        }
        String slug = toSlug(name);
        if (repository.existsBySlugIgnoreCase(slug)) {
            throw new ApiException(HttpStatus.CONFLICT, "Category slug already exists.");
        }
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setDescription(req.description() == null ? null : req.description().trim());
        c.setImageUrl(req.imageUrl() == null || req.imageUrl().isBlank() ? "/images/produce-editorial.jpg" : req.imageUrl().trim());
        c.setActive(req.active() == null || req.active());
        return toResponse(repository.save(c));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest req) {
        Category c = repository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found."));
        String name = req.name().trim();
        if (!c.getName().equalsIgnoreCase(name) && repository.existsByNameIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Another category already uses this name.");
        }
        c.setName(name);
        c.setSlug(toSlug(name));
        c.setDescription(req.description() == null ? null : req.description().trim());
        if (req.imageUrl() != null && !req.imageUrl().isBlank()) {
            c.setImageUrl(req.imageUrl().trim());
        }
        if (req.active() != null) {
            c.setActive(req.active());
        }
        return toResponse(repository.save(c));
    }

    @Transactional
    public void deactivate(Long id) {
        Category c = repository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found."));
        c.setActive(false);
        repository.save(c);
    }

    private String toSlug(String name) {
        return name.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
    }

    private CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getSlug(), c.getDescription(),
                c.getImageUrl(), c.isActive(), c.getCreatedAt());
    }
}
