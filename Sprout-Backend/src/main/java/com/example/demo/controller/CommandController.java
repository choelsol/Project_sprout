package com.example.demo.controller;

import com.example.demo.model.DeviceCommand;
import com.example.demo.repository.DeviceCommandRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*; com.example.demo.controller;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/command")
public class CommandController {

    private final DeviceCommandRepository deviceCommandRepository;

    public CommandController(DeviceCommandRepository deviceCommandRepository) {
        this.deviceCommandRepository = deviceCommandRepository;
    }

    // React Native 앱에서 호출하는 API
    @PostMapping("/{deviceId}")
    public ResponseEntity<String> receiveCommand(@PathVariable String deviceId, @RequestBody Map<String, String> payload) {
        String command = payload.get("command");

        DeviceCommand deviceCommand = deviceCommandRepository.findByDeviceId(deviceId)
                .orElse(new DeviceCommand()); // 기존 명령이 없으면 새로 생성

        deviceCommand.setDeviceId(deviceId);
        deviceCommand.setCommand(command);
        deviceCommandRepository.save(deviceCommand);

        return ResponseEntity.ok("명령 수신 성공");
    }

    // ESP32에서 호출하는 API
    @GetMapping("/{deviceId}")
    @Transactional
    public ResponseEntity<String> getCommand(@PathVariable String deviceId) {
        Optional<DeviceCommand> commandOpt = deviceCommandRepository.findByDeviceId(deviceId);

        if (commandOpt.isPresent()) {
            DeviceCommand deviceCommand = commandOpt.get();
            String command = deviceCommand.getCommand();

            // 명령을 전달한 후에는 DB에서 비워서 중복 실행을 방지합니다.
            deviceCommand.setCommand(null);
            deviceCommandRepository.save(deviceCommand);

            return ResponseEntity.ok(command);
        }

        return ResponseEntity.noContent().build(); // 보낼 명령이 없음
    }
}