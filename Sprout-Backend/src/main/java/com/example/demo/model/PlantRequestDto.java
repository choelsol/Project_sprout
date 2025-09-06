package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public class PlantRequestDto {
    private String name;

    @JsonProperty("image_url")
    private String imageUrl;

    @JsonProperty("water_cycle_days")
    private int waterCycleDays;

    @JsonProperty("water_cycle_code")
    private int waterCycleCode;

    @JsonProperty("light_exposure_code")
    private int lightExposureCode;

    public PlantRequestDto() {}

    public String getName() {
        return name;
    }
    public void setName(String name) {
        this.name = name;
    }

    public String getImageUrl() {
        return imageUrl;
    }
    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public int getWaterCycleDays() {
        return waterCycleDays;
    }
    public void setWaterCycleDays(int waterCycleDays) {
        this.waterCycleDays = waterCycleDays;
    }

    public int getWaterCycleCode() {
        return waterCycleCode;
    }
    public void setWaterCycleCode(int waterCycleCode) {
        this.waterCycleCode = waterCycleCode;
    }

    public int getLightExposureCode() {
        return lightExposureCode;
    }
    public void setLightExposureCode(int lightExposureCode) {
        this.lightExposureCode = lightExposureCode;
    }
}
