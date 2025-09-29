import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import styles from '../../styles/SoilMoistureChartStyles';

// --- 기본 설정 ---
const YOUR_EC2_PUBLIC_IP = "3.219.84.242"; // 본인의 EC2 공인 IP로 변경
const WEBSOCKET_URL = `ws://${YOUR_EC2_PUBLIC_IP}:9090/ws`; // 웹소켓 주소 (/ws 경로 추가)

const SoilMoistureChart = () => {
  const [moisture, setMoisture] = useState(null);

  // --- 실시간 데이터 수신을 위한 useEffect ---
  useEffect(() => {
    const ws = new WebSocket(WEBSOCKET_URL);

    ws.onopen = () => console.log("토양 습도 차트: 웹소켓 연결 성공");
    ws.onerror = (e) => console.error("토양 습도 차트: 웹소켓 에러", e);
    ws.onclose = () => console.log("토양 습도 차트: 웹소켓 연결 종료");

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // 서버가 soilMoisture 라는 이름으로 데이터를 보내준다고 가정
        if (data.soilMoisture !== undefined) {
          // 0-4095 값을 0-100%로 변환
          const pct = Math.round(((4095 - Number(data.soilMoisture)) / 4095) * 100);
          setMoisture(pct);
        }
      } catch (error) {
        console.error("토양 습도 데이터 처리 오류:", error);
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
  // 습도 값이 null일 경우를 대비하여 0으로 처리
  const currentMoisture = moisture === null ? 0 : moisture;
  const progress = (currentMoisture / 100) * circumference;

  return (
    <View style={styles.container}>
      <View style={styles.chartWrapper}>
        <Svg width={200} height={200} style={{ transform: [{ rotate: '-90deg' }] }}>
          {/* 배경 원 */}
          <Circle
            stroke="#E9EAC7"
            strokeWidth={strokeWidth}
            fill="#E9EAC7"
            cx="100"
            cy="100"
            r={radius}
          />
          {/* 진행 원 */}
          <Circle
            cx="100" cy="100" r={radius}
            stroke="#344221"
            strokeWidth={strokeWidth}
            fill="transparent" // 배경을 투명하게 하여 겹치지 않게 함
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
          />
        </Svg>
        {/* 가운데에 습도 값 표시 */}
        <Text style={styles.label}>
          {moisture === null ? '--' : `${moisture}`} %
        </Text>
      </View>

      <View style={styles.tempBox}>
        <Text style={styles.tempText}>Soil moisture</Text>
      </View>
    </View>
  );
};

export default SoilMoistureChart;