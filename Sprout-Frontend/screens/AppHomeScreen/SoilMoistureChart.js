import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import styles from '../../styles/SoilMoistureChartStyles';

// ✅ SoilMoistureChart 컴포넌트: 토양 습도를 원형 차트로 시각화
const SoilMoistureChart = () => {
  const [moisture, setMoisture] = useState(null); // 초기 습도를 0%로 설정

  const radius = 70; // TemperatureChart와 동일한 반지름 크기
  const strokeWidth = 15; // TemperatureChart와 동일한 선 굵기
  const circumference = 2 * Math.PI * radius; // 원 둘레 계산
  const progress = (moisture / 100) * circumference; // 현재 습도에 따른 진행 길이 계산

  useEffect(() => {
    let isMounted = true;   // 컴포넌트 마운트 상태 체크용
    let fetching = false;   // 현재 fetch 중인지 여부

    const fetchSoil = async () => {
      if (fetching) return;  // 이전 요청이 끝나지 않았으면 무시
      fetching = true;
      try {
        const res = await fetch("http://192.168.0.236:8090/api/sensor");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const { soil } = await res.json();
        const pct = Math.round(((4095 - soil) / 4095) * 100);
        console.log("soil fetch success:", pct);
        if (isMounted) setMoisture(pct);
      } catch (err) {
        console.warn("soil fetch error:", err);
      } finally {
        fetching = false;
      }
    };

    fetchSoil(); // 첫 요청 즉시 실행
    const intervalId = setInterval(fetchSoil, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.chartWrapper}>
        <Svg width={200} height={200}>
          {/* 배경 원 */}
          <Circle
            cx="100" cy="100" r={radius}
            stroke="#E9F7E2"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* 진행 원 */}
          <Circle
            cx="100" cy="100" r={radius}
            stroke="#32720F"
            strokeWidth={strokeWidth}
            fill="#E9F7E2"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
          />
        </Svg>
        {/* 가운데에 습도 값 표시 */}
        <Text style={styles.label}>{moisture} %</Text>
      </View>

      {/* Temperature 텍스트 박스 */}
      <View style={styles.tempBox}>
        <Text style={styles.tempText}>Soil moisture</Text>
      </View>

    </View>
  );
};

export default SoilMoistureChart;
