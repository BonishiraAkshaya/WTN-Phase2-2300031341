package com.agriconnect.product.service;

import com.agriconnect.product.dto.ProductRequest;
import com.agriconnect.product.entity.Category;
import com.agriconnect.product.entity.Product;
import com.agriconnect.product.entity.ProductUnit;
import com.agriconnect.product.exception.ApiException;
import com.agriconnect.product.kafka.ProductEventPublisher;
import com.agriconnect.product.repository.CategoryRepository;
import com.agriconnect.product.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private FarmerIdentityClient farmerIdentityClient;
    @Mock
    private ProductEventPublisher eventPublisher;

    @InjectMocks
    private ProductService service;

    @Test
    void createProductSavesAndPublishesKafkaEvent() {
        Category cat = new Category();
        cat.setId(1L);
        cat.setName("Spices & Herbs");
        cat.setActive(true);

        when(farmerIdentityClient.getByUserId(10L))
                .thenReturn(new FarmerIdentityClient.FarmerIdentity(3L, 10L, "Kaveri Natural Farm", "VERIFIED"));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(55L);
            return p;
        });

        ProductRequest req = new ProductRequest(
                1L, "Guntur Red Chilies", "Sun-dried organic chilies from Guntur.",
                "KG", new BigDecimal("240.00"), "Andhra Pradesh", "Guntur",
                LocalDate.now(), null, true, 100, 15
        );

        var res = service.createProduct(10L, req, "corr-1");
        assertEquals(55L, res.id());
        assertEquals(new BigDecimal("240.00"), res.unitPrice());
        assertEquals("Kaveri Natural Farm", res.farmerName());
        verify(eventPublisher).publishProductCreated(55L, 3L, "Guntur Red Chilies", 100, 15, "corr-1");
    }

    @Test
    void updateProductRejectsNonOwnerFarmer() {
        Product existing = new Product();
        existing.setId(55L);
        existing.setFarmerId(99L);
        existing.setUnit(ProductUnit.KG);

        when(productRepository.findWithCategoryById(55L)).thenReturn(Optional.of(existing));
        when(farmerIdentityClient.getByUserId(10L))
                .thenReturn(new FarmerIdentityClient.FarmerIdentity(3L, 10L, "Kaveri Natural Farm", "VERIFIED"));

        ProductRequest req = new ProductRequest(
                1L, "Hijack", "Trying to edit another farmer's listing.",
                "KG", new BigDecimal("10.00"), "AP", "Guntur", null, null, false, null, null
        );

        ApiException ex = assertThrows(ApiException.class, () -> service.updateProduct(55L, 10L, false, req));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
        verify(productRepository, never()).save(any());
    }

    @Test
    void deleteProductSoftDeletesForOwner() {
        Product existing = new Product();
        existing.setId(55L);
        existing.setFarmerId(3L);
        existing.setActive(true);

        when(productRepository.findById(55L)).thenReturn(Optional.of(existing));
        when(farmerIdentityClient.getByUserId(10L))
                .thenReturn(new FarmerIdentityClient.FarmerIdentity(3L, 10L, "Kaveri Natural Farm", "VERIFIED"));

        service.deleteProduct(55L, 10L, false);
        assertFalse(existing.isActive());
        verify(productRepository).save(existing);
    }
}
