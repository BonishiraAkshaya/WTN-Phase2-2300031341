package com.agriconnect.product.service;

import com.agriconnect.product.dto.PagedResponse;
import com.agriconnect.product.dto.ProductRequest;
import com.agriconnect.product.dto.ProductResponse;
import com.agriconnect.product.entity.Category;
import com.agriconnect.product.entity.Product;
import com.agriconnect.product.entity.ProductUnit;
import com.agriconnect.product.exception.ApiException;
import com.agriconnect.product.kafka.ProductEventPublisher;
import com.agriconnect.product.repository.CategoryRepository;
import com.agriconnect.product.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final FarmerIdentityClient farmerIdentityClient;
    private final ProductEventPublisher eventPublisher;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            FarmerIdentityClient farmerIdentityClient,
            ProductEventPublisher eventPublisher
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.farmerIdentityClient = farmerIdentityClient;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> searchPublic(
            String q,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String state,
            Boolean organic,
            String sort,
            int page,
            int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);
        Pageable pageable = PageRequest.of(safePage, safeSize, resolveSort(sort));

        String cleanQ = (q == null || q.isBlank()) ? null : q.trim();
        String cleanState = (state == null || state.isBlank()) ? null : state.trim();

        Page<Product> result = productRepository.searchPublicProducts(
                cleanQ, categoryId, minPrice, maxPrice, cleanState, organic, pageable);

        return new PagedResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public ProductResponse getPublicById(Long id) {
        Product p = productRepository.findWithCategoryById(id)
                .filter(Product::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
        return toResponse(p);
    }

    @Transactional(readOnly = true)
    public ProductResponse getInternalById(Long id) {
        Product p = productRepository.findWithCategoryById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
        return toResponse(p);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listMyProducts(Long userId) {
        var farmer = farmerIdentityClient.getByUserId(userId);
        return productRepository.findByFarmerIdOrderByCreatedAtDesc(farmer.id())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public ProductResponse createProduct(Long userId, ProductRequest req, String correlationId) {
        var farmer = farmerIdentityClient.getByUserId(userId);
        Category category = categoryRepository.findById(req.categoryId())
                .filter(Category::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected category is invalid or inactive."));

        Product product = new Product();
        product.setFarmerId(farmer.id());
        product.setFarmerName(farmer.farmName());
        product.setCategory(category);
        product.setSku(generateSku(req.name()));
        applyFields(product, req);
        product.setActive(true);

        Product saved = productRepository.save(product);

        int initialStock = req.initialStock() != null ? req.initialStock() : 0;
        int threshold = req.lowStockThreshold() != null ? req.lowStockThreshold() : 10;
        eventPublisher.publishProductCreated(
                saved.getId(), saved.getFarmerId(), saved.getName(), initialStock, threshold, correlationId);

        return toResponse(saved);
    }

    @Transactional
    public ProductResponse updateProduct(Long productId, Long userId, boolean isAdmin, ProductRequest req) {
        Product product = productRepository.findWithCategoryById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));

        if (!isAdmin) {
            var farmer = farmerIdentityClient.getByUserId(userId);
            if (!product.getFarmerId().equals(farmer.id())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You can only edit your own products.");
            }
        }

        Category category = categoryRepository.findById(req.categoryId())
                .filter(Category::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected category is invalid or inactive."));

        product.setCategory(category);
        applyFields(product, req);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long productId, Long userId, boolean isAdmin) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));

        if (!isAdmin) {
            var farmer = farmerIdentityClient.getByUserId(userId);
            if (!product.getFarmerId().equals(farmer.id())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You can only delete your own products.");
            }
        }

        product.setActive(false);
        productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> listAllForAdmin(int page, int size) {
        Page<Product> result = productRepository.findAllByOrderByCreatedAtDesc(
                PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 50)));
        return new PagedResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional
    public ProductResponse updateActiveStatus(Long productId, boolean active) {
        Product product = productRepository.findWithCategoryById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
        product.setActive(active);
        return toResponse(productRepository.save(product));
    }

    private void applyFields(Product p, ProductRequest req) {
        p.setName(req.name().trim());
        p.setDescription(req.description().trim());
        p.setUnit(parseUnit(req.unit()));
        p.setUnitPrice(req.unitPrice());
        p.setCurrency("INR");
        p.setOriginState(req.originState().trim());
        p.setOriginDistrict(req.originDistrict() == null ? null : req.originDistrict().trim());
        p.setHarvestDate(req.harvestDate());
        p.setImageUrl(req.imageUrl() == null || req.imageUrl().isBlank()
                ? "/images/produce-editorial.jpg"
                : req.imageUrl().trim());
        p.setOrganic(req.organic());
    }

    private ProductUnit parseUnit(String raw) {
        try {
            return ProductUnit.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid unit. Use KG, QUINTAL, GRAM, LITRE, DOZEN, or CRATE.");
        }
    }

    private Sort resolveSort(String sort) {
        if (sort == null) return Sort.by(Sort.Direction.DESC, "createdAt");
        return switch (sort.trim().toLowerCase()) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "unitPrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "unitPrice");
            case "name_asc" -> Sort.by(Sort.Direction.ASC, "name");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

    private String generateSku(String name) {
        String prefix = name.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
        prefix = prefix.substring(0, Math.min(4, prefix.length()));
        if (prefix.isBlank()) prefix = "AGRI";
        return prefix + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private ProductResponse toResponse(Product p) {
        return new ProductResponse(
                p.getId(), p.getFarmerId(), p.getFarmerName(),
                p.getCategory().getId(), p.getCategory().getName(),
                p.getName(), p.getSku(), p.getDescription(), p.getUnit().name(),
                p.getUnitPrice(), p.getCurrency(), p.getOriginState(), p.getOriginDistrict(),
                p.getHarvestDate(), p.getImageUrl(), p.isOrganic(), p.isActive(),
                p.getCreatedAt(), p.getUpdatedAt());
    }
}
