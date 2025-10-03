package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
// RestTemplate 관련 import는 제거합니다.

@SpringBootApplication
public class PlantAppApplication {

    public static void main(String[] args) {
        SpringApplication.run(PlantAppApplication.class, args);
    }

    // 이전에 있던 BCryptPasswordEncoder 빈 정의는 삭제합니다.
    /*
    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    */
    
    // 이전에 있던 RestTemplate 빈 정의는 삭제합니다.
    /*
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
    */
}