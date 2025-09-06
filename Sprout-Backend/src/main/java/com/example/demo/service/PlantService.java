package com.example.demo.service;

import com.example.demo.model.Plant;
import com.example.demo.model.PlantRequestDto;
import com.example.demo.model.User;
import com.example.demo.repository.PlantRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PlantService {

    private final PlantRepository plantRepository;

    public PlantService(PlantRepository plantRepository) {
        this.plantRepository = plantRepository;
    }

    public Plant savePlant(PlantRequestDto dto, User user) {
        Optional<Plant> optionalPlant = plantRepository.findByUserAndName(user, dto.getName());

        if (optionalPlant.isPresent()) {
            // 수정
            Plant existingPlant = optionalPlant.get();
            existingPlant.setImageUrl(dto.getImageUrl());
            existingPlant.setWaterCycleDays(dto.getWaterCycleDays());
            existingPlant.setWaterCycleCode(dto.getWaterCycleCode());
            existingPlant.setLightExposureCode(dto.getLightExposureCode());
            return plantRepository.save(existingPlant);
        } else {
            // 새로 등록
            Plant newPlant = new Plant(
                user,
                dto.getName(),
                dto.getImageUrl(),
                dto.getWaterCycleDays(),
                dto.getWaterCycleCode(),
                dto.getLightExposureCode()
            );
            return plantRepository.save(newPlant);
        }
    }

    public List<Plant> getPlantsByUser(User user) {
        return plantRepository.findByUserId(user.getId());
    }

    public Plant getPlantById(Long id) {
        return plantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Plant not found with id: " + id));
    }

    public boolean deletePlantById(Long id, User user) {
        Optional<Plant> plantOpt = plantRepository.findByIdAndUser(id, user);
        if (plantOpt.isPresent()) {
            plantRepository.delete(plantOpt.get());
            return true;
        }
        return false;
    }
}
