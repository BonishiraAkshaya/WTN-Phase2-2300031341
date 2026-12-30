package com.agriconnect.product.config;

import com.agriconnect.product.entity.Category;
import com.agriconnect.product.repository.CategoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CategoryDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(CategoryDataSeeder.class);
    private final CategoryRepository categoryRepository;

    public CategoryDataSeeder(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) {
            return;
        }
        List<Category> defaults = List.of(
                cat("Vegetables", "vegetables", "Fresh farm-picked vegetables and leafy greens"),
                cat("Grains & Millets", "grains-millets", "Paddy, wheat, ragi, bajra, jowar, and heirloom rice"),
                cat("Pulses & Legumes", "pulses-legumes", "Toor dal, chickpeas, green gram, and cleaned lentils"),
                cat("Spices & Herbs", "spices-herbs", "Raw turmeric, chilies, coriander, ginger, and seasonings"),
                cat("Seasonal Fruits", "seasonal-fruits", "Orchard-harvested mangoes, bananas, and citrus"),
                cat("Oilseeds & Natural Inputs", "oilseeds", "Groundnuts, sesame, mustard seeds, and wholesale lots")
        );
        categoryRepository.saveAll(defaults);
        log.info("Seeded {} default agricultural product categories.", defaults.size());
    }

    private Category cat(String name, String slug, String desc) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setDescription(desc);
        c.setImageUrl("/images/produce-editorial.jpg");
        c.setActive(true);
        return c;
    }
}
