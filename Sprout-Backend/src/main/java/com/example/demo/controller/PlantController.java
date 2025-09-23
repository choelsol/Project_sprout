package com.example.demo.controller;

import com.example.demo.model.Plant;
import com.example.demo.model.PlantRequestDto;
import com.example.demo.model.User;
import com.example.demo.service.PlantService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
//PlantController.java 상단에 추가
import com.example.demo.model.PlantRecommendationRequestDto;


import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/plants")
public class PlantController {

    private final PlantService plantService;

    public PlantController(PlantService plantService) {
        this.plantService = plantService;
    }

    // 식물 등록 또는 수정
    @PostMapping
    public Plant registerOrUpdatePlant(@RequestBody PlantRequestDto dto, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return plantService.savePlant(dto, user);
    }

    // 로그인한 사용자의 식물 목록 조회
    @GetMapping
    public List<Plant> getUserPlants(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return plantService.getPlantsByUser(user);
    }

    // 개별 식물 상세 조회
    @GetMapping("/{id}")
    public Plant getPlantById(@PathVariable Long id) {
        return plantService.getPlantById(id);
    }

    // 삭제 요청 (쿼리 파라미터 방식)
    @PostMapping("/delete")
    public ResponseEntity<String> deletePlant(@RequestParam("id") Long id, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        boolean deleted = plantService.deletePlantById(id, user);
        if (deleted) {
            return ResponseEntity.ok("Plant deleted (id: " + id + ")");
        } else {
            return ResponseEntity.badRequest().body("Plant not found or not authorized to delete (id: " + id + ")");
        }
    }

    // 삭제 요청 (JSON body 방식)
    @PostMapping("/delete/json")
    public ResponseEntity<String> deletePlantByJson(@RequestBody Map<String, Long> body, Authentication authentication) {
        Long id = body.get("id");
        User user = (User) authentication.getPrincipal();
        boolean deleted = plantService.deletePlantById(id, user);
        if (deleted) {
            return ResponseEntity.ok("Plant deleted (id: " + id + ")");
        } else {
            return ResponseEntity.badRequest().body("Plant not found or not authorized to delete (id: " + id + ")");
        }
    }
    @PostMapping("/recommendations")
    public List<Plant> getRecommendedPlants(@RequestBody PlantRecommendationRequestDto dto) {
        return plantService.recommendPlants(dto);
    }
}
