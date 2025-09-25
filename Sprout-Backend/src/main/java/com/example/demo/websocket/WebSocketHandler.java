package com.example.demo.websocket;

import com.example.demo.model.SensorData;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Component // 이 클래스를 스프링이 관리하는 객체로 등록
public class WebSocketHandler extends TextWebSocketHandler {

    // 접속한 클라이언트(세션)들을 저장할 리스트
    private final List<WebSocketSession> sessions = new CopyOnWriteArrayList<>();
    // Java 객체를 JSON 문자열로 변환하기 위한 도구
    private final ObjectMapper objectMapper = new ObjectMapper();

    // 클라이언트가 서버에 접속했을 때 호출됨
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.add(session);
        System.out.println("웹소켓 연결 성공! 세션 ID: " + session.getId() + ", 총 세션: " + sessions.size());
    }

    // 클라이언트의 접속이 끊어졌을 때 호출됨
    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        sessions.remove(session);
        System.out.println("웹소켓 연결 종료! 세션 ID: " + session.getId() + ", 총 세션: " + sessions.size());
    }
    
    // 모든 클라이언트에게 메시지를 보내는 메소드 (이 메소드를 Controller에서 호출할 것임)
    public void broadcast(SensorData sensorData) throws IOException {
        // SensorData 객체를 JSON 문자열로 변환
        String messagePayload = objectMapper.writeValueAsString(sensorData);
        TextMessage message = new TextMessage(messagePayload);

        // 접속된 모든 세션에 메시지 전송
        for (WebSocketSession session : sessions) {
            if (session.isOpen()) {
                session.sendMessage(message);
            }
        }
    }
}