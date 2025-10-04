package com.example.demo.controller;

import com.example.demo.model.SensorData;
import com.example.demo.repository.SensorDataRepository;
import com.example.demo.service.WebSocketService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sensor")
public class SensorController {

    private final SensorDataRepository sensorDataRepository;
    private final WebSocketService webSocketService;

    public SensorController(SensorDataRepository sensorDataRepository, WebSocketService webSocketService) {
        this.sensorDataRepository = sensorDataRepository;
        this.webSocketService = webSocketService;
    }

    @PostMapping
    public ResponseEntity<SensorData> saveSensorData(@RequestBody SensorData sensorData) {
        // ✅ [추가] ESP32로부터 데이터가 도착했는지 확인하는 로그
        System.out.println("✅ Received sensor data from ESP32: " + sensorData.toString());

        SensorData savedData = sensorDataRepository.save(sensorData);
        webSocketService.sendSensorData(savedData);
        return ResponseEntity.ok(savedData);
    }
}