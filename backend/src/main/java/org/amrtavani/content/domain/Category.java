package org.amrtavani.content.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "categories")
public class Category {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(nullable = false, unique = true, length = 80) private String slug;
    @Column(nullable = false, length = 120) private String name;
    @Column(name = "sanskrit_term", length = 120) private String sanskritTerm;
    private String description;

    public Integer getId() { return id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSanskritTerm() { return sanskritTerm; }
    public void setSanskritTerm(String sanskritTerm) { this.sanskritTerm = sanskritTerm; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}