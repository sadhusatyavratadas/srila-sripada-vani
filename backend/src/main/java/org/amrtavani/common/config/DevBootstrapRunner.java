package org.amrtavani.common.config;

import org.amrtavani.admin.domain.AdminUser;
import org.amrtavani.admin.repository.AdminUserRepository;
import org.amrtavani.content.domain.Category;
import org.amrtavani.content.repository.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("dev")
public class DevBootstrapRunner implements CommandLineRunner {

    private final AdminUserRepository adminUserRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;

    public DevBootstrapRunner(
        AdminUserRepository adminUserRepository,
        CategoryRepository categoryRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.adminUserRepository = adminUserRepository;
        this.categoryRepository = categoryRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (adminUserRepository.findByEmailAndActiveTrue("admin@amrtavani.org").isEmpty()) {
            AdminUser admin = new AdminUser();
            admin.setEmail("admin@amrtavani.org");
            admin.setFullName("AMṚTA VĀṆĪ Dev Administrator");
            admin.setPasswordHash(passwordEncoder.encode("AmrtavaniDev2026!"));
            admin.setRole(AdminUser.Role.SUPER_ADMIN);
            adminUserRepository.save(admin);
        }

        if (categoryRepository.count() == 0) {
            seedCategory("science-and-spirituality", "Science and Spirituality", "Vijñāna & Adhyātma");
            seedCategory("consciousness-and-self", "Consciousness and the Self", "Cetanā & Ātmā");
            seedCategory("bhakti-and-devotion", "Bhakti and Devotional Service", "Bhakti-yoga");
        }
    }

    private void seedCategory(String slug, String name, String sanskrit) {
        Category c = new Category();
        c.setSlug(slug);
        c.setName(name);
        c.setSanskritTerm(sanskrit);
        categoryRepository.save(c);
    }
}