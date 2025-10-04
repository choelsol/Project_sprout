package com.example.demo.config;

import com.example.demo.handler.SensorWebSocketHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket // 웹소켓 기능을 활성화합니다.
public class WebSocketConfig implements WebSocketConfigurer {

    private final SensorWebSocketHandler sensorWebSocketHandler;

    // Spring이 자동으로 SensorWebSocketHandler를 주입해줍니다.
    public WebSocketConfig(SensorWebSocketHandler sensorWebSocketHandler) {
        this.sensorWebSocketHandler = sensorWebSocketHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        // 클라이언트가 "/ws" 경로로 웹소켓 연결을 시도하면,
        // sensorWebSocketHandler가 그 요청을 처리하도록 설정합니다.
        // setAllowedOrigins("*")는 모든 도메인에서의 접속을 허용합니다. (CORS 설정)
        registry.addHandler(sensorWebSocketHandler, "/ws").setAllowedOrigins("*");
    }
}