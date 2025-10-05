package com.example.demo.controller;

import com.example.demo.model.Device;
import com.example.demo.model.User;
import com.example.demo.repository.DeviceRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.CommandService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/command")
public class CommandController {

    private final CommandService commandService;
    private final DeviceRepository deviceRepository;
    private final UserRepository userRepository;

    public CommandController(CommandService commandService, DeviceRepository deviceRepository, UserRepository userRepository) {
        this.commandService = commandService;
        this.deviceRepository = deviceRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/{deviceId}")
    public ResponseEntity<String> postCommand(@PathVariable String deviceId, @RequestBody Map<String, String> commandPayload) {
        // 1. 현재 로그인한 사용자 정보 가져오기 (JWT 필터에서 이미 검증됨)
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName(); // Principal은 email입니다.
        Optional<User> currentUserOpt = userRepository.findByEmail(email);

        if (currentUserOpt.isEmpty()) {
            // JWT 필터를 통과했다면 이 경우는 거의 발생하지 않지만, 안전을 위해 검사합니다.
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("인증된 사용자 정보를 찾을 수 없습니다.");
        }
        Long currentUserId = currentUserOpt.get().getId();

        // 2. 기기 정보 조회
        Optional<Device> deviceOpt = deviceRepository.findByDeviceId(deviceId);
        if (deviceOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("등록되지 않은 기기입니다.");
        }

        // 3. 현재 사용자가 기기 소유자인지 확인
        if (!deviceOpt.get().getUserId().equals(currentUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("이 기기에 대한 제어 권한이 없습니다.");
        }

        // 4. 페이로드에서 실제 명령어 추출 및 실행
        String command = commandPayload.get("command");
        if (command == null || command.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("'command' 필드가 비어있거나 누락되었습니다.");
        }
        
        commandService.setCommand(deviceId, command);
        return ResponseEntity.ok("명령이 성공적으로 전송되었습니다.");
    }

    @GetMapping("/{deviceId}")
    public ResponseEntity<String> getCommand(@PathVariable String deviceId) {
        String command = commandService.getCommand(deviceId);
        if (command != null) {
            return ResponseEntity.ok(command);
        } else {
            return ResponseEntity.noContent().build();
        }
    }
}