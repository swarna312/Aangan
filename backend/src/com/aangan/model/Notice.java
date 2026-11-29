package com.aangan.model;

import java.io.Serializable;
import java.time.LocalDate;

public class Notice implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String title;
    private String description;
    private String category; // "GENERAL", "MAINTENANCE", "EVENT", "MESS", "EXAMINATION", "URGENT"
    private String priority; // "NORMAL", "IMPORTANT", "URGENT"
    private int publishedBy;
    private String publishedByName;
    private LocalDate publishedDate;
    private LocalDate expiryDate;
    private boolean isActive;

    public Notice() {
        this.publishedDate = LocalDate.now();
        this.isActive = true;
        this.priority = "NORMAL";
        this.category = "GENERAL";
    }

    public Notice(int id, String title, String description, String category, String priority, int publishedBy, String publishedByName, LocalDate publishedDate) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;
        this.priority = priority;
        this.publishedBy = publishedBy;
        this.publishedByName = publishedByName;
        this.publishedDate = publishedDate;
        this.isActive = true;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public int getPublishedBy() { return publishedBy; }
    public void setPublishedBy(int publishedBy) { this.publishedBy = publishedBy; }

    public String getPublishedByName() { return publishedByName; }
    public void setPublishedByName(String publishedByName) { this.publishedByName = publishedByName; }

    public LocalDate getPublishedDate() { return publishedDate; }
    public void setPublishedDate(LocalDate publishedDate) { this.publishedDate = publishedDate; }

    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }

    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
}
