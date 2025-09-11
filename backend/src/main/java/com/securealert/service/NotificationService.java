package com.securealert.service;

import com.securealert.model.Contact;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    
    @Value("${twilio.account.sid}")
    private String twilioAccountSid;
    
    @Value("${twilio.auth.token}")
    private String twilioAuthToken;
    
    @Value("${twilio.phone.number}")
    private String twilioPhoneNumber;
    
    public boolean sendEmergencyNotification(Contact contact, String message, String location) {
        try {
            // Send SMS using Twilio
            boolean smsSent = sendSMS(contact.getPhone(), formatEmergencyMessage(message, location));
            
            // Send Email if available
            boolean emailSent = true;
            if (contact.getEmail() != null && !contact.getEmail().isEmpty()) {
                emailSent = sendEmail(contact.getEmail(), "Emergency Alert", formatEmergencyMessage(message, location));
            }
            
            return smsSent && emailSent;
            
        } catch (Exception e) {
            System.err.println("Failed to send notification to " + contact.getName() + ": " + e.getMessage());
            return false;
        }
    }
    
    private boolean sendSMS(String phoneNumber, String message) {
        // Implement Twilio SMS sending
        // Twilio.init(twilioAccountSid, twilioAuthToken);
        // Message.creator(new PhoneNumber(phoneNumber), new PhoneNumber(twilioPhoneNumber), message).create();
        
        System.out.println("SMS sent to " + phoneNumber + ": " + message);
        return true; // Simulate success
    }
    
    private boolean sendEmail(String email, String subject, String message) {
        // Implement email sending using JavaMail API
        System.out.println("Email sent to " + email + ": " + message);
        return true; // Simulate success
    }
    
    private String formatEmergencyMessage(String message, String location) {
        StringBuilder formatted = new StringBuilder();
        formatted.append("🚨 EMERGENCY ALERT 🚨\n\n");
        formatted.append(message);
        
        if (location != null && !location.isEmpty()) {
            formatted.append("\n\nLocation: ").append(location);
        }
        
        formatted.append("\n\nThis is an automated emergency message from SecureAlert.");
        return formatted.toString();
    }
}
