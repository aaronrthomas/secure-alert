package com.securealert.model;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "alerts")
public class Alert {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String message;
    
    private String location;
    
    @Column(name = "contact_ids")
    private String contactIds; // JSON array of contact IDs
    
    @Enumerated(EnumType.STRING)
    private AlertStatus status;
    
    @Column(name = "sent_at")
    private LocalDateTime sentAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    public enum AlertStatus {
        PENDING, SENT, FAILED, DELIVERED
    }
    
    // Constructors
    public Alert() {}
    
    public Alert(String message, String location, String contactIds) {
        this.message = message;
        this.location = location;
        this.contactIds = contactIds;
        this.status = AlertStatus.PENDING;
        this.createdAt = LocalDateTime.now();
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    
    public String getContactIds() { return contactIds; }
    public void setContactIds(String contactIds) { this.contactIds = contactIds; }
    
    public AlertStatus getStatus() { return status; }
    public void setStatus(AlertStatus status) { this.status = status; }
    
    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
