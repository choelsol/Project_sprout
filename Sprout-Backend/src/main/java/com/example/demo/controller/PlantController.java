package com.example.demo.controller;

import com.example.demo.model.*;
import com.example.demo.service.PlantService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/plants")
public class PlantController {

    private final PlantService plantService;

    public PlantController(PlantService plantService) {
        this.plantService = plantService;
    }

    // ✅ 이미지 업로드 기능을 포함한 식물 등록/수정 API
    @PostMapping(consumes = { MediaType.MULTIPART_FORM_DATA_VALUE })
    public Plant registerOrUpdatePlant(
            @RequestPart("dto") PlantRequestDto dto,
            @RequestPart(value = "imageFile", required = false) MultipartFile imageFile,
            Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return plantService.savePlant(dto, imageFile, user);
    }

    // ... (나머지 기존 API는 그대로 유지) ...
    @GetMapping
    public List<Plant> getUserPlants(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return plantService.getPlantsByUser(user);
    }

    @GetMapping("/{id}")
    public Plant getPlantById(@PathVariable Long id) {
        return plantService.getPlantById(id);
    }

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
    public ResponseEntity<List<RecommendedPlant>> saveRecommendedPlants(@RequestBody PlantRecommendationRequestDto dto,
                                                                        Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<Plant> recommendedPlants = plantService.recommendPlants(dto);
        List<RecommendedPlant> savedPlants = plantService.saveRecommendedPlants(recommendedPlants, user);

        return ResponseEntity.ok(savedPlants);
    }

    @GetMapping("/recommendations")
    public List<RecommendedPlant> getSavedRecommendedPlants(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return plantService.getSavedRecommendedPlants(user);
    }
}