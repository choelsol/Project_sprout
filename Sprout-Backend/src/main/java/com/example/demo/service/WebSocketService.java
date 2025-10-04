package com.example.demo.service;

import com.example.demo.handler.SensorWebSocketHandler;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
public class WebSocketService {

    private final SensorWebSocketHandler handler;

    public WebSocketService(SensorWebSocketHandler handler) {
        this.handler = handler;
    }

    public void sendSensorData(Object data) {
        try {
            handler.broadcast(data);
        } catch (IOException e) {
            System.err.println("실시간 데이터 전송 오류: " + e.getMessage());
        }
    }
}