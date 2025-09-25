package com.example.demo.controller;

import com.example.demo.model.SensorData;
import com.example.demo.repository.SensorDataRepository;
import com.example.demo.websocket.WebSocketHandler;

import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api")
public class SensorController {

    @Autowired
    private SensorDataRepository sensorDataRepository;

    @Autowired
    private WebSocketHandler webSocketHandler; // 웹소켓 핸들러를 자동으로 불러온다.

    private static final Map<String, String> latestCommands = new ConcurrentHashMap<>();

    @PostMapping("/sensor")
    public ResponseEntity<String> receiveSensorData(
            @RequestHeader("X-API-Key") String apiKey,
            @RequestBody SensorData sensorData) {
        
        final String SECRET_API_KEY = "esp32-project-secret-key-123";
        if (!SECRET_API_KEY.equals(apiKey)) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        SensorData savedData = sensorDataRepository.save(sensorData);
        System.out.println("DB에 데이터 저장 성공! ID: " + savedData.getId());

        // 웹소켓으로 실시간 데이터 전송 명령을 내린다.
        try {
            webSocketHandler.broadcast(savedData);
        } catch (Exception e) {
            System.err.println("웹소켓 브로드캐스트 실패: " + e.getMessage());
        }

        return ResponseEntity.ok("데이터 수신 및 저장 완료");
    }

    @GetMapping("/led/on")
    public ResponseEntity<String> setLedOn(@RequestParam int level) {
        String deviceId = "living_room_pot_1";
        String command = "on?level=" + level;
        latestCommands.put(deviceId, command);
        System.out.println("명령 수신: " + deviceId + " -> " + command);
        return ResponseEntity.ok("LED ON (Level " + level + ") 명령이 서버에 저장되었습니다.");
    }

    @GetMapping("/led/off")
    public ResponseEntity<String> setLedOff() {
        String deviceId = "living_room_pot_1";
        String command = "off";
        latestCommands.put(deviceId, command);

        System.out.println("명령 수신: " + deviceId + " -> " + command);
        return ResponseEntity.ok("LED OFF 명령이 서버에 저장되었습니다.");
    }

    @GetMapping("/command/{deviceId}")
    public ResponseEntity<String> getCommandForDevice(@PathVariable String deviceId) {
        String command = latestCommands.remove(deviceId);
        if (command != null) {
            System.out.println("명령 전달: " + deviceId + " <- " + command);
            return ResponseEntity.ok(command);
        } else {
            return ResponseEntity.noContent().build();
        }
    }
}