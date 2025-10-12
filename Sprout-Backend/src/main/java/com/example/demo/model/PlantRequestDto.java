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

    // ⭐️⭐️ Base64 이미지 전송을 위해 추가된 필드 ⭐️⭐️

    // 💡 Base64 인코딩된 이미지 문자열을 저장합니다.
    private String base64Image;

    // 💡 이미지의 원본 파일 이름 (서버에서 확장자 추출에 사용)
    private String fileName;

    // 💡 이미지의 MIME 타입 (예: image/jpeg)
    private String fileType;
}