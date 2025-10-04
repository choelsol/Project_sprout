package com.example.demo.controller;

import com.example.demo.model.SensorData;
import com.example.demo.repository.SensorDataRepository;
import com.example.demo.service.WebSocketService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*; com.example.demo.controller;

@RestController
@RequestMapping("/api")
public class SensorController {

    private final SensorDataRepository sensorDataRepository;
    private final WebSocketService webSocketService;

    public SensorController(SensorDataRepository sensorDataRepository, WebSocketService webSocketService) {
        this.sensorDataRepository = sensorDataRepository;
        this.webSocketService = webSocketService;
    }

    @PostMapping("/sensor")
    public ResponseEntity<String> receiveSensorData(@RequestBody SensorData data) {
        // 1. ESP32로부터 받은 센서 데이터를 DB에 저장합니다.
        SensorData savedData = sensorDataRepository.save(data);

        // 2. 저장된 데이터를 웹소켓에 연결된 모든 클라이언트(앱)에게 전송합니다.
        webSocketService.sendSensorData(savedData);

        return ResponseEntity.ok("데이터 수신 및 저장 성공");
    }
}