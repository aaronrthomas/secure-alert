package com.securealert.service;

import com.securealert.model.Alert;
import com.securealert.model.Contact;
import com.securealert.repository.AlertRepository;
import com.securealert.repository.ContactRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AlertService {
    
    @Autowired
    private AlertRepository alertRepository;
    
    @Autowired
    private ContactRepository contactRepository;
    
    @Autowired
    private NotificationService notificationService;
    
    public Alert sendEmergencyAlert(String message, String location, List<Long> contactIds) {
        // Create alert record
        Alert alert = new Alert(message, location, contactIds.toString());
        alert = alertRepository.save(alert);
        
        try {
            // Get contacts
            List<Contact> contacts = contactRepository.findAllById(contactIds);
            
            // Send notifications
            boolean allSent = true;
            for (Contact contact : contacts) {
                boolean sent = notificationService.sendEmergencyNotification(contact, message, location);
                if (!sent) {
                    allSent = false;
                }
            }
            
            // Update alert status
            alert.setStatus(allSent ? Alert.AlertStatus.SENT : Alert.AlertStatus.FAILED);
            alert.setSentAt(LocalDateTime.now());
            
        } catch (Exception e) {
            alert.setStatus(Alert.AlertStatus.FAILED);
        }
        
        return alertRepository.save(alert);
    }
    
    public List<Alert> getAllAlerts() {
        return alertRepository.findAllByOrderByCreatedAtDesc();
    }
    
    public Alert retryAlert(Long alertId) {
        Alert alert = alertRepository.findById(alertId).orElse(null);
        if (alert == null) {
            throw new RuntimeException("Alert not found");
        }
        
        // Parse contact IDs and retry sending
        // Implementation similar to sendEmergencyAlert
        
        return alert;
    }
}
