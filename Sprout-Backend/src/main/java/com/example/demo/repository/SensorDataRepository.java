package com.example.demo.repository;

import com.example.demo.model.SensorData;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SensorDataRepository extends JpaRepository<SensorData, Long> {
    // 이 파일은 내용이 비어있는 것이 정상입니다!
    // JpaRepository를 상속받는 것만으로도 기본적인 save(), findById() 등의 기능이 자동으로 만들어집니다.
}
