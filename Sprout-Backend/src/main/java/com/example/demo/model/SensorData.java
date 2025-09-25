package com.example.demo.model;

import lombok.Getter;
import lombok.Setter;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sensor_data") // DB에 있는 실제 테이블 이름
@Getter
@Setter
public class SensorData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String deviceId;
    private float temperature;
    private float humidity;
    private int soilMoisture;
    private int lightLevel;

    @Column(updatable = false)
    private LocalDateTime timestamp;

    @PrePersist // 데이터가 DB에 저장되기 직전에 자동으로 현재 시간을 기록
    public void prePersist() {
        this.timestamp = LocalDateTime.now();
    }
}

