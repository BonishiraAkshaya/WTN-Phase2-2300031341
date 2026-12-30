package com.agriconnect.product.controller;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.product.dto.PagedResponse;
import com.agriconnect.product.dto.ProductRequest;
import com.agriconnect.product.dto.ProductResponse;
import com.agriconnect.product.exception.ApiException;
import com.agriconnect.product.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products", description = "Product catalog search, farmer CRUD, and admin moderation")
public class ProductController {

    private static final long MAX_IMAGE_BYTES = 2 * 1024 * 1024;
    private static final Pattern SAFE_IMAGE_NAME = Pattern.compile("^[a-f0-9-]{36}\\.(jpg|png|webp)$");

    private final ProductService service;
    private final String internalToken;
    private final Path uploadDir;

    public ProductController(
            ProductService service,
            @Value("${security.internal.token}") String internalToken,
            @Value("${app.uploads.dir:uploads/products}") String uploadDir
    ) {
        this.service = service;
        this.internalToken = internalToken;
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @GetMapping
    @Operation(summary = "Public: search, filter, sort, and paginate active products")
    public ResponseEntity<PagedResponse<ProductResponse>> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) Boolean organic,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(service.searchPublic(q, categoryId, minPrice, maxPrice, state, organic, sort, page, size));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Public: get active product details")
    public ResponseEntity<ProductResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getPublicById(id));
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: list own product listings")
    public ResponseEntity<List<ProductResponse>> listMine(Authentication auth) {
        return ResponseEntity.ok(service.listMyProducts((Long) auth.getPrincipal()));
    }

    @PostMapping
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: create a new agricultural product listing")
    public ResponseEntity<ProductResponse> create(
            Authentication auth,
            @Valid @RequestBody ProductRequest request,
            @RequestHeader(value = RoleConstants.HEADER_CORRELATION_ID, required = false) String correlationId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createProduct((Long) auth.getPrincipal(), request, correlationId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER','ADMIN')")
    @Operation(summary = "Farmer (owner) or Admin: update a product listing")
    public ResponseEntity<ProductResponse> update(
            @PathVariable Long id,
            Authentication auth,
            @Valid @RequestBody ProductRequest request
    ) {
        boolean isAdmin = hasAdminRole(auth);
        return ResponseEntity.ok(service.updateProduct(id, (Long) auth.getPrincipal(), isAdmin, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER','ADMIN')")
    @Operation(summary = "Farmer (owner) or Admin: deactivate (soft-delete) a product listing")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id, Authentication auth) {
        service.deleteProduct(id, (Long) auth.getPrincipal(), hasAdminRole(auth));
        return ResponseEntity.ok(Map.of("message", "Product removed from active catalog."));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: list all products for monitoring")
    public ResponseEntity<PagedResponse<ProductResponse>> listAllAdmin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(service.listAllForAdmin(page, size));
    }

    @PatchMapping("/admin/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: activate or deactivate a product")
    public ResponseEntity<ProductResponse> updateStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        boolean active = Boolean.TRUE.equals(body.get("active"));
        return ResponseEntity.ok(service.updateActiveStatus(id, active));
    }

    @GetMapping("/internal/{id}")
    @Operation(hidden = true)
    public ResponseEntity<ProductResponse> internalGet(
            @PathVariable Long id,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        if (token == null || !MessageDigest.isEqual(
                token.getBytes(StandardCharsets.UTF_8),
                internalToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid internal service token.");
        }
        return ResponseEntity.ok(service.getInternalById(id));
    }

    @PostMapping(value = "/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('FARMER','ADMIN')")
    @Operation(summary = "Farmer/Admin: upload a product image (JPEG/PNG/WEBP, max 2 MB)")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image file is required.");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image file must be 2 MB or smaller.");
        }
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unable to read uploaded image.");
        }
        String ext = detectImageExtension(bytes);
        if (ext == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported image format. Upload JPEG, PNG, or WEBP.");
        }
        String filename = UUID.randomUUID() + ext;
        try {
            Files.createDirectories(uploadDir);
            Files.write(uploadDir.resolve(filename), bytes);
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to store uploaded image.");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("imageUrl", "/api/products/images/" + filename));
    }

    @GetMapping("/images/{filename}")
    @Operation(summary = "Public: serve uploaded product image")
    public ResponseEntity<byte[]> getUploadedImage(@PathVariable String filename) {
        if (!SAFE_IMAGE_NAME.matcher(filename).matches()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid image filename.");
        }
        Path target = uploadDir.resolve(filename).normalize();
        if (!target.startsWith(uploadDir) || !Files.isRegularFile(target)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Image not found.");
        }
        try {
            byte[] data = Files.readAllBytes(target);
            MediaType mediaType = filename.endsWith(".png") ? MediaType.IMAGE_PNG
                    : filename.endsWith(".webp") ? MediaType.parseMediaType("image/webp")
                    : MediaType.IMAGE_JPEG;
            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS).cachePublic())
                    .body(data);
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to read image.");
        }
    }

    private String detectImageExtension(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return ".jpg";
        }
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47
                && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) {
            return ".png";
        }
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return ".webp";
        }
        return null;
    }

    private boolean hasAdminRole(Authentication auth) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> RoleConstants.ROLE_ADMIN.equals(a.getAuthority()));
    }
}
