package com.securealert.controller;

import com.securealert.model.Alert;
import com.securealert.service.AlertService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alerts")
@CrossOrigin(origins = "*")
public class AlertController {
    
    @Autowired
    private AlertService alertService;
    
    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendEmergencyAlert(@RequestBody Map<String, Object> alertData) {
        try {
            String message = (String) alertData.get("message");
            String location = (String) alertData.get("location");
            List<Long> contactIds = (List<Long>) alertData.get("contactIds");
            
            Alert alert = alertService.sendEmergencyAlert(message, location, contactIds);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "alertId", alert.getId(),
                "message", "Emergency alert sent successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to send emergency alert: " + e.getMessage()
            ));
        }
    }
    
    @GetMapping("/history")
    public ResponseEntity<List<Alert>> getAlertHistory() {
        List<Alert> alerts = alertService.getAllAlerts();
        return ResponseEntity.ok(alerts);
    }
    
    @PostMapping("/{id}/retry")
    public ResponseEntity<Map<String, Object>> retryAlert(@PathVariable Long id) {
        try {
            Alert alert = alertService.retryAlert(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Alert retry initiated"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to retry alert: " + e.getMessage()
            ));
        }
    }
}
