import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import styles from '../../styles/TemperatureChartStyles';

// --- 기본 설정 ---
const YOUR_EC2_PUBLIC_IP = "3.219.84.242"; // 본인의 EC2 공인 IP로 변경
const WEBSOCKET_URL = `ws://${YOUR_EC2_PUBLIC_IP}:9090/ws`; // 웹소켓 주소 (/ws 경로 추가)

const TemperatureChart = () => {
  const [temperature, setTemperature] = useState(null);

  // --- 실시간 데이터 수신을 위한 useEffect ---
  useEffect(() => {
    const ws = new WebSocket(WEBSOCKET_URL);

    ws.onopen = () => console.log("온도 차트: 웹소켓 연결 성공");
    ws.onerror = (e) => console.error("온도 차트: 웹소켓 에러", e);
    ws.onclose = () => console.log("온도 차트: 웹소켓 연결 종료");

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // 서버가 temperature 라는 이름으로 데이터를 보내준다고 가정
        if (data.temperature !== undefined) {
          setTemperature(Number(data.temperature));
        }
      } catch (error) {
        console.error("온도 데이터 처리 오류:", error);
      }
    };

    // 컴포넌트가 사라질 때 웹소켓 연결 정리
    return () => {
      ws.close();
    };
  }, []); // 최초 렌더링 시 한 번만 실행

  // --- 원형 차트 계산 로직 ---
  const radius = 70;
  const strokeWidth = 15;
  const circumference = 2 * Math.PI * radius;
  // 온도가 null일 경우를 대비하여 0으로 처리
  const currentTemp = temperature === null ? 0 : temperature;
  // 0~70 범위로 값 제한
  const clamped = Math.min(Math.max(currentTemp, 0), 70); 
  const strokeDashoffset = circumference * (1 - clamped / 70);

  return (
    <View style={styles.chartContainer}>
      <Svg width={200} height={200} style={{ transform: [{ rotate: '-90deg' }] }}>
        {/* 배경 원 */}
        <Circle
          stroke="#E9F7E2"
          strokeWidth={strokeWidth}
          fill="transparent"
          cx="100"
          cy="100"
          r={radius}
        />
        {/* 진행률 원 */}
        <Circle
          stroke="#32720F"
          strokeWidth={strokeWidth}
          fill="transparent"
          cx="100"
          cy="100"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={styles.chartCenter}>
        {/* 온도가 null일 때는 로딩 표시('--') */}
        <Text style={styles.chartText}>
            {temperature === null ? '--' : `${temperature.toFixed(1)}`} ℃
        </Text>
      </View>

      <View style={styles.tempBox}>
        <Text style={styles.tempText}>Temperature</Text>
      </View>
    </View>
  );
};

export default TemperatureChart;