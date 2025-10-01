package com.example.demo.model;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PlantRequestDto {
    // ✅ ID 필드 추가: 수정 시 필수적으로 사용됩니다.
    private Long id;

    private String name;

    @JsonProperty("image_url")
    private String imageUrl;

    @JsonProperty("water_cycle_days")
    private int waterCycleDays;

    @JsonProperty("water_cycle_code")
    private int waterCycleCode;

    @JsonProperty("light_exposure_code")
    private int lightExposureCode;
}