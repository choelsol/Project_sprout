package com.example.demo.service;

import com.example.demo.model.GrowthLogRequestDto;
import com.example.demo.model.GrowthLog;
import com.example.demo.model.User;
import com.example.demo.repository.GrowthLogRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Optional;

@Service
public class GrowthLogService {

    private final GrowthLogRepository growthLogRepository;

    public GrowthLogService(GrowthLogRepository growthLogRepository) {
        this.growthLogRepository = growthLogRepository;
    }

    public void saveLog(GrowthLogRequestDto dto, User user) {
        Optional<GrowthLog> optionalLog = growthLogRepository.findByUserAndLogDate(user, dto.getLogDate());

        if (optionalLog.isPresent()) {
            GrowthLog existingLog = optionalLog.get();
            if (dto.getMemo() == null || dto.getMemo().trim().isEmpty()) {
                // 빈 내용이면 기존 메모 삭제
                growthLogRepository.delete(existingLog);
            } else {
                existingLog.setMemo(dto.getMemo());
                growthLogRepository.save(existingLog);
            }
        } else {
            if (dto.getMemo() != null && !dto.getMemo().trim().isEmpty()) {
                GrowthLog newLog = new GrowthLog(user, dto.getMemo(), dto.getLogDate());
                growthLogRepository.save(newLog);
            }
            // 새로 만들려는 메모가 빈 내용이면 아무 동작 안 함
        }
    }

    // 특정 날짜 메모 조회
    public Optional<GrowthLog> getLogByUserAndDate(User user, LocalDate logDate) {
        return growthLogRepository.findByUserAndLogDate(user, logDate);
    }
}
