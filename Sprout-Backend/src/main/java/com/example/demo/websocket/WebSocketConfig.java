package com.example.demo.websocket;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket // 스프링에 웹소켓 기능을 활성화하라고 알려줍니다.
public class WebSocketConfig implements WebSocketConfigurer {

    @Autowired
    private WebSocketHandler webSocketHandler; // 1단계에서 만든 핸들러를 자동으로 불러옵니다.

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        // React Native 앱이 "/ws" 라는 경로로 웹소켓 연결을 요청하도록 설정합니다.
        // setAllowedOrigins("*")는 모든 주소에서의 접속을 허용하는 설정입니다.
        registry.addHandler(webSocketHandler, "/ws").setAllowedOrigins("*");
    }
}