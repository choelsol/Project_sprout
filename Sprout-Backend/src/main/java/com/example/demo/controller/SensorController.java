package com.example.demo.controller;

import com.example.demo.model.SensorData;
import com.example.demo.repository.SensorDataRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api") // 이 컨트롤러의 모든 주소는 /api 로 시작됩니다.
public class SensorController {

    @Autowired // 스프링에게 SensorDataRepository(창고 관리팀)를 자동으로 연결해달라고 요청
    private SensorDataRepository sensorDataRepository;

    // 최종 경로는 /api/sensor 가 됩니다.
    @PostMapping("/sensor")
    public ResponseEntity<String> receiveSensorData(@RequestBody SensorData sensorData) {
        
        // 1. ESP32로부터 받은 데이터를
        // 2. sensorDataRepository를 통해 DB에 저장합니다.
        sensorDataRepository.save(sensorData);

        System.out.println("DB에 데이터 저장 성공! ID: " + sensorData.getId());

        // 3. ESP32에게 성공했다는 응답을 보냅니다.
        return ResponseEntity.ok("데이터 수신 및 저장 완료");
    }
}