package com.example.demo.service;

import com.example.demo.model.GrowthLogRequestDto;
import com.example.demo.model.GrowthLog;
import com.example.demo.model.User;
import com.example.demo.repository.GrowthLogRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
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
        }
    }

    public Optional<GrowthLog> getLogByUserAndDate(User user, LocalDate logDate) {
        return growthLogRepository.findByUserAndLogDate(user, logDate);
    }

    // ✅ 사용자의 모든 일지 목록을 가져오는 메서드 추가
    public List<GrowthLog> getAllGrowthLogsByUser(User user) {
        return growthLogRepository.findByUser(user);
    }
}