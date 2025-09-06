// TemperatureChart.js 상단
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const TemperatureChart = () => {
  // 온도 값을 상태로 관리 (초기값은 0)
  const [temperature, setTemperature] = useState(null);

  useEffect(() => {
    let isMounted = true;  // 컴포넌트 마운트 상태 체크용
    let fetching = false;  // 현재 fetch 중인지 여부

    const fetchTemp = async () => {
      if (fetching) return;  // 이전 요청이 끝나지 않았으면 중복 실행 방지
      fetching = true;
      try {
        const res = await fetch("http://192.168.0.236:8090/api/sensor");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const { temp } = await res.json();

        console.log("Temp fetch success:", temp);
        if (isMounted) setTemperature(Number(temp));
      } catch (err) {
        console.warn("Temp fetch error:", err);
      } finally {
        fetching = false;
      }
    };

    fetchTemp(); // 첫 호출 즉시 실행
    const intervalId = setInterval(fetchTemp, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);


  // 3) 0~70 범위로 클램핑
  const clamped = Math.min(Math.max(temperature, 0), 70);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  // 3) 범위 대비 진행률 계산
  const strokeDashoffset = circumference * (1 - clamped / 70);// 온도 값을 0~70 범위의 진행률로 가정
  const strokeWidth = 15; // 선 굵기

  return (
    <View style={styles.chartContainer}>
      <Svg width={200} height={200}>
        {/* 배경 원 */}
        <Circle
          stroke="#E9F7E2"
          fill="#E9F7E2"
          cx="100"
          cy="100"
          r={radius}
          strokeWidth={strokeWidth}
        />
        {/* 진행률 원 */}
        <Circle
          stroke="#32720F"
          fill="#E9F7E2"
          cx="100"
          cy="100"
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference}`}
          strokeDashoffset={`${strokeDashoffset}`}
          strokeLinecap="round"
        />
      </Svg>
      <View style={styles.chartCenter}>
        <Text style={styles.chartText}>{temperature} ℃</Text>
      </View>

      {/* Temperature 텍스트 박스 */}
      <View style={styles.tempBox}>
        <Text style={styles.tempText}>Temperature</Text>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  chartContainer: {
    position: "absolute",
    left: 130,
    top: 8,
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartCenter: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartText: {
    fontSize: 35,
    fontWeight: 'bold',
    color: '#12491E',
  },
  tempBox: {
    position: 'absolute',
    left: -93, // 원의 왼편에 위치
    top: 76, // 원과 수평 맞추기
    backgroundColor: '#32720F', // 배경색
    paddingHorizontal: 7.5,
    paddingVertical: 4.5,
    borderRadius: 60,
    borderColor: '#32720F',
  },
  tempText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
export default TemperatureChart;

