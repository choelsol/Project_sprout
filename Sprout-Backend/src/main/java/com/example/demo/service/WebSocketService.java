package com.example.demo.service;

import com.example.demo.handler.SensorWebSocketHandler;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class WebSocketService {

    private final SensorWebSocketHandler handler;
    private final ObjectMapper objectMapper;

    public WebSocketService(SensorWebSocketHandler handler, ObjectMapper objectMapper) {
        this.handler = handler;
        this.objectMapper = objectMapper;
    }

    public void sendSensorData(Object data) {
        try {
            String message = objectMapper.writeValueAsString(data);
            handler.broadcast(message);
        } catch (Exception e) {
            System.err.println("실시간 데이터 전송 오류: " + e.getMessage());
        }
    }
}