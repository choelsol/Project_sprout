import React, { useState, useEffect } from 'react';
// ✅ 1. ScrollView를 import 합니다.
import { Modal, Platform, TextInput, View, Text, TouchableOpacity, StyleSheet, Alert, Image, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import PagerView from 'react-native-pager-view';
import styles from '../../styles/IotStyles';

const sunLevels = [
  { id: 'a', label: '1단계', off: require('../../assets/sun-a-off.png'), on: require('../../assets/sun-a-on.png') },
  { id: 'b', label: '2단계', off: require('../../assets/sun-b-off.png'), on: require('../../assets/sun-b-on.png') },
  { id: 'c', label: '3단계', off: require('../../assets/sun-c-off.png'), on: require('../../assets/sun-c-on.png') },
];



const IOTSettingsScreen = ({ navigation }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [soilMoisture, setSoilMoisture] = useState(0);
  const [temperature, setTemperature] = useState(0);
  const [lightLevel, setLightLevel] = useState(0);
  const [ledStatus, setLedStatus] = useState(false);
  const [selectedId, setSelectedId] = useState(null);


  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        const res = await fetch("http://192.168.0.236:8090/api/sensor");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();

        setTemperature(Number(data.temp));
        setSoilMoisture(Math.round(((4095 - Number(data.soil)) / 4095) * 100));
        setLightLevel(Number(data.light));

        await AsyncStorage.setItem('temperature', JSON.stringify(Number(data.temp)));
        await AsyncStorage.setItem('soilMoisture', JSON.stringify(Math.round(((4095 - Number(data.soil)) / 4095) * 100)));
        await AsyncStorage.setItem('lightLevel', JSON.stringify(Number(data.light)));

      } catch (err) {
        console.warn("센서 데이터 가져오기 실패:", err);
      }
    };

    fetchSensorData();
    const intervalId = setInterval(fetchSensorData, 5000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const loadStoredValues = async () => {
      const storedLed = await AsyncStorage.getItem('ledStatus');
      const storedSelectedId = await AsyncStorage.getItem('selectedId');
      const storedSoil = await AsyncStorage.getItem('soilMoisture');
      const storedTemp = await AsyncStorage.getItem('temperature');
      const storedLight = await AsyncStorage.getItem('lightLevel');

      if (storedLed !== null) setLedStatus(storedLed === 'true');
      if (storedSelectedId) setSelectedId(storedSelectedId);
      if (storedSoil !== null) setSoilMoisture(JSON.parse(storedSoil));
      if (storedTemp !== null) setTemperature(JSON.parse(storedTemp));
      if (storedLight !== null) setLightLevel(JSON.parse(storedLight));
    };
    loadStoredValues();
  }, []);

  const handleBackPress = () => navigation.goBack();

  const toggleLedStatus = async () => {
    const newStatus = !ledStatus;
    try {
      const modeMap = { a: 'on1', b: 'on2', c: 'on3' };
      if (!ledStatus && !modeMap[selectedId]) {
        Alert.alert('경고', '햇빛 단계를 먼저 선택하세요.');
        return;
      }
      const url = `http://192.168.0.236:8090/api/led/${ledStatus ? 'off' : modeMap[selectedId]}`;
      axios.get(url);
      setLedStatus(newStatus);
      await AsyncStorage.setItem('ledStatus', newStatus.toString());
    } catch (error) {
      console.warn(error);
    }
  };

  const [pageIndex, setPageIndex] = useState(0);
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async () => {
    if (!ssid.trim()) {
      return Alert.alert('알림', '와이파이 아이디(SSID)를 입력하세요.');
    }
    
    try {
      // 1. 전송할 데이터를 URL 파라미터 형식으로 만듭니다. (예: "ssid=my_wifi&password=1234")
      const params = new URLSearchParams();
      params.append('ssid', ssid);
      params.append('password', password);

      // 2. axios로 전송하되, 헤더를 'application/x-www-form-urlencoded'로 지정합니다.
      const response = await axios.post(`http://${ESP32_LOCAL_IP}:8090/wifi`, params.toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        timeout: 5000, // 5초 타임아웃 설정
      });

      Alert.alert('성공', 'Wi-Fi 정보가 ESP32로 전송되었습니다. 기기가 잠시 후 네트워크에 연결됩니다.');
      console.log('Wi-Fi 정보 전송 성공:', response.data);
    } catch (error) {
      Alert.alert('전송 실패', 'Wi-Fi 정보 전송에 실패했습니다. 아래 사항을 확인해주세요:\n\n1. 스마트폰이 "ESP32_Setup" Wi-Fi에 연결되어 있나요?\n2. ESP32 기기의 전원이 켜져 있나요?');
      console.error('Wi-Fi 정보 전송 실패:', error);
    }
    console.log('SSID:', ssid);
    console.log('Password:', password);
  };


  return (
    // ✅ 2. View를 ScrollView로 변경합니다.
    <ScrollView style={styles.container}>
      {/* 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress}>
          <Image
            source={require('../../assets/back_icon2.png')}
            style={styles.backButton}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>IOT 설정 페이지</Text>
      </View>

      {/* wifi연결 */}
      <View style={styles.wifiContainer}>
        <Text style={styles.wifiTitle}>네트워크 연결</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.wifiButton}>
          <Text style={styles.wifiButtonText}>Wi-Fi 설정</Text>
        </TouchableOpacity>
      </View>

      {/* Modal */}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <View style={styles.indicatorContainer}>
              {[0, 1, 2, 3].map(i => (
                <View
                  key={i}
                  style={[
                    styles.indicatorDot,
                    pageIndex === i && styles.activeIndicatorDot,
                  ]}
                />
              ))}
            </View>
            <PagerView
              style={styles.pagerView}
              initialPage={0}
              orientation="horizontal"
              onPageSelected={e => setPageIndex(e.nativeEvent.position)}
            >
              <View key="1" style={styles.page}>
                <Image
                  source={require('../../assets/wifi.png')}
                  style={{ width: 250, height: 250, top: 32 }}
                  resizeMode="contain"
                />
                <Text style={[styles.modalTitle, { marginTop: 40, textAlign: 'center', fontWeight: '700', fontSize: 17, color: '#58A72E', fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto' }]}>
                  휴대기기 와이파이 검색에서 {"\n"}
                  "SPROUT_wifi"를 찾아 연결하세요.{"\n"}
                  연결이 완료된 상태에서 다음 설정을 진행합니다.
                </Text>
              </View>
              <View key="2" style={styles.page}>
                <Image
                  source={require('../../assets/Antenna.png')}
                  style={{ width: 120, height: 120, top: 22 }}
                  resizeMode="contain"
                />
                <Text style={styles.modalTitle}></Text>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>와이파이 아이디(SSID)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="와이파이 아이디 입력"
                    value={ssid}
                    onChangeText={setSsid}
                  />
                  <Text style={styles.label}>비밀번호</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="비밀번호 입력"
                    secureTextEntry={true}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity style={styles.sendButton} onPress={handleSubmit}>
                    <Text style={styles.sendButtonText}>보내기</Text>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.modalTitle, { marginTop: 10, textAlign: 'center', fontWeight: '700', color: '#58A72E', fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto' }]}>
                  사용 중인 와이파이의 이름과 비밀번호를 Sprout 기기에 전송합니다.{"\n"}
                  이를 통해 Sprout 기기가 해당 네트워크에{"\n"} 연결할 수 있습니다.
                </Text>
              </View>
              <View key="3" style={styles.page}>
                <Image
                  source={require('../../assets/wifi.png')}
                  style={{ width: 250, height: 250, top: 32 }}
                  resizeMode="contain"
                />
                <Text style={[styles.instructionText, { marginTop: 40, textAlign: 'center', fontWeight: '700', fontSize: 17, color: '#58A72E', fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto' }]}>
                  다시 휴대기기 와이파이 검색에서 {"\n"}
                  사용자의 기존 와이파이를 연결하세요.
                  Sprout 기기에 보낸 와이파이 정보와
                  일치해야합니다.{"\n"}
                </Text>
              </View>
              <View key="4" style={styles.page}>
                <Image
                  source={require('../../assets/Logo.png')}
                  style={{ width: 220, height: 220, top: 32 }}
                  resizeMode="contain"
                />
                <Text style={[styles.modalTitle, { fontSize: 16, lineHeight: 25, color: '#333', paddingHorizontal: 20, marginTop: 20, textAlign: 'center', fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto' }]}>
                  Wi-Fi 연결이 완료되었습니다. {"\n"}
                  이제 Sprout을 시작할 수 있습니다.
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                  <Text style={styles.closeButtonText}>설정 완료</Text>
                </TouchableOpacity>
              </View>
            </PagerView>
          </View>
        </View>
      </Modal>

      <View style={styles.sensorDataContainer}>
        <Text style={styles.sensorTitle}>센서 데이터</Text>
        <View style={styles.infoContainer}>
          <Text style={styles.label}>토양 습도</Text>
          <Text style={styles.infoValue}>{soilMoisture}%</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.label}>대기 온도</Text>
          <Text style={styles.infoValue}>{temperature}°C</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.label}>조도</Text>
          <Text style={styles.infoValue}>{lightLevel} lux</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.label}>LED</Text>
        </View>
        <View style={styles.sunButtonContainer}>
          {sunLevels.map((level) => (
            <TouchableOpacity
              key={level.id}
              onPress={async () => {
                setSelectedId(level.id);
                await AsyncStorage.setItem('selectedId', level.id);
                if (ledStatus) {
                  const modeMap = { a: 'on1', b: 'on2', c: 'on3' };
                  try {
                    const url = `http://192.168.0.236:8090/api/led/${modeMap[level.id]}`;
                    await axios.get(url);
                  } catch (error) {
                    console.warn(error);
                  }
                }
              }}
              style={styles.sunbutton}
            >
              <Image
                source={selectedId === level.id ? level.on : level.off}
                style={styles.sunimage}
              />
              <Text style={selectedId === level.id ? styles.labelSelected : styles.label}>
                {level.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.ledToggleContainer}>
          <TouchableOpacity
            style={[styles.ledButton, ledStatus ? styles.ledOn : styles.ledOff]}
            onPress={toggleLedStatus}
          >
            <Text style={styles.ledButtonText}>{ledStatus ? 'LED On' : 'LED Off'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView> // ✅ ScrollView로 닫아줍니다.
  );
};

export default IOTSettingsScreen;