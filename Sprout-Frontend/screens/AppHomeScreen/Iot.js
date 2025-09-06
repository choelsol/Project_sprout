import React, { useState, useEffect } from 'react';
import { Modal, Platform, TextInput, View, Text, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import PagerView from 'react-native-pager-view';

const sunLevels = [
  { id: 'a', label: '1단계', off: require('../../assets/sun-a-off.png'), on: require('../../assets/sun-a-on.png') },
  { id: 'b', label: '2단계', off: require('../../assets/sun-b-off.png'), on: require('../../assets/sun-b-on.png') },
  { id: 'c', label: '3단계', off: require('../../assets/sun-c-off.png'), on: require('../../assets/sun-c-on.png') },
];



const IOTSettingsScreen = ({ navigation }) => {
  const [modalVisible, setModalVisible] = useState(false); // ✅ 모달 상태 추가
  const [soilMoisture, setSoilMoisture] = useState(0); // 토양 수분
  const [temperature, setTemperature] = useState(0); // 온도
  const [lightLevel, setLightLevel] = useState(0); // 조도
  const [ledStatus, setLedStatus] = useState(false); // LED 상태
  const [selectedId, setSelectedId] = useState(null); // ☑ 햇빛 수준 선택


  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        const res = await fetch("http://192.168.0.236:8090/api/sensor");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();

        setTemperature(Number(data.temp));     // 대기 온도
        setSoilMoisture(Math.round(((4095 - Number(data.soil)) / 4095) * 100)); // 토양 습도
        setLightLevel(Number(data.light));     //  조도 Lux

        // AsyncStorage에 저장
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
      const modeMap = {
        a: 'on1',
        b: 'on2',
        c: 'on3',
      };

      // ✅ 햇빛 단계가 선택되지 않았는데 LED를 켜려고 할 경우 방지
      if (!ledStatus && !modeMap[selectedId]) {
        Alert.alert('경고', '햇빛 단계를 먼저 선택하세요.');
        return;
      }

      const url = `http://192.168.0.236:8090/api/led/${ledStatus ? 'off' : modeMap[selectedId]}`;
      axios.get(url);

      setLedStatus(newStatus);

      // ✅ 여기 추가
      await AsyncStorage.setItem('ledStatus', newStatus.toString());

    } catch (error) {

      console.warn(error);
    }
  };

  // 모달창 인디케이터 상태          
  const [pageIndex, setPageIndex] = useState(0);

  // 모달창-2번 페이지 입력
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = () => {
    if (!ssid.trim()) {
      alert('와이파이 아이디를 입력하세요.');
      return;
    }
    // 여기서 보내기 로직 추가
    console.log('SSID:', ssid);
    console.log('Password:', password);
  };


  return (

    <View style={styles.container}>

      {/* 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress}>
          <Image
            source={require('../../assets/back_icon2.png')} // back_icon2.png 경로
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
            {/* 인디케이터 */}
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

            {/* 모달 페이지 내용 */}
            <PagerView
              style={styles.pagerView}
              initialPage={0}
              orientation="horizontal"
              onPageSelected={e => setPageIndex(e.nativeEvent.position)}
            >
              {/* 1번 */}
              <View key="1" style={styles.page}>
                <Image
                  source={require('../../assets/wifi.png')}
                  style={{ width: 250, height: 250, top: 32 }}
                  resizeMode="contain"
                />

                <Text style={[styles.modalTitle, {
                  marginTop: 40,
                  textAlign: 'center',
                  fontWeight: '700',
                  fontSize: 17,
                  color: '#58A72E',   // 파란색 계열 부드러운 색상
                  fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto',
                }]}>
                  휴대기기 와이파이 검색에서 {"\n"}
                  "SPROUT_wifi"를 찾아 연결하세요.{"\n"}
                  연결이 완료된 상태에서 다음 설정을 진행합니다.
                </Text>
              </View>

              {/* 2번 */}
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

                <Text style={[styles.modalTitle, {
                  marginTop: 10,
                  textAlign: 'center',
                  fontWeight: '700',
                  color: '#58A72E',   // 파란색 계열 부드러운 색상
                  fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto',
                }]}>
                  사용 중인 와이파이의 이름과 비밀번호를 Sprout 기기에 전송합니다.{"\n"}
                  이를 통해 Sprout 기기가 해당 네트워크에{"\n"} 연결할 수 있습니다.
                </Text>
              </View>

              {/* 3번 */}
              <View key="3" style={styles.page}>
                <Image
                  source={require('../../assets/wifi.png')}
                  style={{ width: 250, height: 250, top: 32 }}
                  resizeMode="contain"
                />
                <Text style={[styles.instructionText, {
                  marginTop: 40,
                  textAlign: 'center',
                  fontWeight: '700',
                  fontSize: 17,
                  color: '#58A72E',   // 파란색 계열 부드러운 색상
                  fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto',
                }]}>
                  다시 휴대기기 와이파이 검색에서 {"\n"}
                  사용자의 기존 와이파이를 연결하세요.
                  Sprout 기기에 보낸 와이파이 정보와
                  일치해야합니다.{"\n"}
                </Text>
              </View>

              {/* 4번 */}
              <View key="4" style={styles.page}>
                <Image
                  source={require('../../assets/Logo.png')}
                  style={{ width: 220, height: 220, top: 32 }}
                  resizeMode="contain"
                />
                <Text style={[styles.modalTitle, {

                  fontSize: 16,
                  lineHeight: 25,
                  color: '#333', // 원하시는 색상
                  paddingHorizontal: 20, // 좌우 여백으로 텍스트가 짤리지 않게


                  marginTop: 20,
                  textAlign: 'center',
                  fontWeight: '700',
                  color: '#58A72E',   // 파란색 계열 부드러운 색상
                  fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto',
                }]}>
                  Wi-Fi 연결이 완료되었습니다. {"\n"}
                  이제 Sprout을 시작할 수 있습니다.

                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                  <Text style={styles.closeButtonText}>설정 완료</Text>
                </TouchableOpacity>
              </View>
            </PagerView>
          </View>
        </View >
      </Modal >




      {/* 센서 데이터 */}
      < View style={styles.sensorDataContainer} >
        <Text style={styles.sensorTitle}>센서 데이터</Text>

        {/* 토양 수분 */}
        <View style={styles.infoContainer}>
          <Text style={styles.label}>토양 습도</Text>
          <Text style={styles.infoValue}>{soilMoisture}%</Text>
        </View>

        {/* 온도 */}
        <View style={styles.infoContainer}>
          <Text style={styles.label}>대기 온도</Text>
          <Text style={styles.infoValue}>{temperature}°C</Text>
        </View>

        {/* 조도 */}
        <View style={styles.infoContainer}>
          <Text style={styles.label}>조도</Text>
          <Text style={styles.infoValue}>{lightLevel} lux</Text>
        </View>

        {/* LED */}
        <View style={styles.infoContainer}>
          <Text style={styles.label}>LED</Text>
        </View>

        {/* led이미지버튼 */}
        <View style={styles.sunButtonContainer}>
          {sunLevels.map((level) => (
            <TouchableOpacity
              key={level.id}
              onPress={async () => {
                setSelectedId(level.id);
                // ✅ 여기 추가
                await AsyncStorage.setItem('selectedId', level.id);

                if (ledStatus) {
                  const modeMap = {
                    a: 'on1',
                    b: 'on2',
                    c: 'on3',
                  };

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

        {/* LED 상태 토글 버튼 */}
        <View style={styles.ledToggleContainer}>
          <TouchableOpacity
            style={[styles.ledButton, ledStatus ? styles.ledOn : styles.ledOff]}
            onPress={toggleLedStatus}
          >
            <Text style={styles.ledButtonText}>{ledStatus ? 'LED On' : 'LED Off'}</Text>
          </TouchableOpacity>
        </View>

      </View >
      {/*       <Image
        source={require('../../assets/Logo_grey.png')}  // Logo_grey.png 경로
        style={styles.logo}
      /> */}

    </View >
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F7F7F7', // 배경색을 좀 더 밝은 색으로 변경
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40, // 헤더와 센서 데이터 간격을 좀 더 좁힘
  },
  backButton: {
    width: 24,
    height: 24,
    marginRight: 15,
  },
  headerText: {
    fontSize: 24,
    fontWeight: '700', // 헤더 텍스트 크기와 두께를 강화
    color: '#333',
  },
  sensorDataContainer: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5, // 그림자 효과를 좀 더 자연스럽게
    marginBottom: 30,
  },
  wifiContainer: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 15,

    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5, // 그림자 효과를 좀 더 자연스럽게
    marginBottom: 30,
  },
  sensorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#32720F',
    marginBottom: 25,
  },
  wifiTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#32720F',
    marginBottom: 25,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  infoValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#32720F',
  },
  sunButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  sunbutton: {
    alignItems: 'center',
  },
  sunimage: {
    width: 60,
    height: 60,
    marginBottom: 8,
  },
  ledToggleContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  ledButton: {
    height: 50,
    width: 200,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  ledOn: {
    backgroundColor: '#32720F',
  },
  ledOff: {
    backgroundColor: '#ccc',
  },
  ledButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  /*   logo: {
      position: 'absolute',
      width: 100,
      height: 70,
      bottom: 40,
      alignSelf: 'center',
    }, */
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    width: 330,
    height: 620,
    backgroundColor: 'white',
    borderRadius: 30,
    overflow: 'hidden',
  },
  modalTitle: { fontSize: 15, marginBottom: 16 },
  closeButton: { marginTop: 30, padding: 12, backgroundColor: '#58A72E', borderRadius: 30 },
  closeButtonText: { color: '#ffff', fontSize: 18, fontWeight: 'bold' },
  wifiButton: {
    marginTop: 10,
    padding: 15,
    width: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',

  },

  // 모달 인디케이터
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 20,
  },

  // 모달 2번 입력력
  label: {
    alignSelf: 'flex-start',
    marginBottom: 4,
    fontSize: 16,
    color: '#333',

  },
  inputContainer: {
    marginHorizontal: 20,   // 좌우 바깥 여백
    marginVertical: 10,
    borderRadius: 30,
    backgroundColor: '#EBEAEA', // 
    padding: 15, // 내부 여백 넣으면 보기 좋음

  },

  input: {
    width: 250,
    height: 44,
    borderColor: '#fff',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  sendButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 30,
    alignItems: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },


  // 모달 2번 입력


  indicatorDot: {
    width: 55,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#D8D6D6',
    marginHorizontal: 8,
  },

  activeIndicatorDot: {
    backgroundColor: '#77CB4A',
  },
  wifiButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  pagerView: {
    flex: 1,
  },

  page: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  // 모달 3번
  instructionText: {
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 29,
    color: '#333', // 원하시는 색상
    paddingHorizontal: 20, // 좌우 여백으로 텍스트가 짤리지 않게
    marginTop: 10,
  },

});


export default IOTSettingsScreen;