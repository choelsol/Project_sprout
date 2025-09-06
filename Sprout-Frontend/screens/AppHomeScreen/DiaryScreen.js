// import React from 'react';
// import { View, Text, StyleSheet } from 'react-native';

// const DiaryScreen = () => (
//   <View style={styles.container}>
//     <Text>성장일지 화면</Text>
//   </View>
// );

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#77CB4A',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
// });

// export default DiaryScreen;

// 전체 코드 개선본 (물주기 주기 선택 및 알림 설정 추가)
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
  Pressable,
  ScrollView,
  Button,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { Calendar } from 'react-native-calendars';
import { format } from 'date-fns';

const waterLevels = [
  { id: 'a', label: '적어요', off: require('../../assets/water-a-off.png'), on: require('../../assets/water-a-on.png') },
  { id: 'b', label: '보통이에요', off: require('../../assets/water-b-off.png'), on: require('../../assets/water-b-on.png') },
  { id: 'c', label: '많아요', off: require('../../assets/water-c-off.png'), on: require('../../assets/water-c-on.png') },
];

const sunLevels = [
  { id: 'a', label: '적어요', off: require('../../assets/sun-a-off.png'), on: require('../../assets/sun-a-on.png') },
  { id: 'b', label: '보통이에요', off: require('../../assets/sun-b-off.png'), on: require('../../assets/sun-b-on.png') },
  { id: 'c', label: '많아요', off: require('../../assets/sun-c-off.png'), on: require('../../assets/sun-c-on.png') },
];


export default function App() {

  const navigation = useNavigation();
  const route = useRoute();

  const [plantData, setPlantData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState(null);

  const [form, setForm] = useState({ name: '', water: '', sun: '', image: null });
  const [waterLevel, setWaterLevel] = useState(null);
  const [sunLevel, setSunLevel] = useState(null);
  const [isIotConnected, setIsIotConnected] = useState(false);
  const [wateringDayVisible, setWateringDayVisible] = useState(false);
  const [wateringInterval, setWateringInterval] = useState(null);

  const [selectedDate, setSelectedDate] = useState('');
  const [memos, setMemos] = useState({});
  const [memoText, setMemoText] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [showOptions, setShowOptions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
    setMemoText(memos[day.dateString] || '');
    setShowModal(true);
  };

  const handleSave = () => {
    setMemos({ ...memos, [selectedDate]: memoText });
    setShowModal(false);
    setMemoText('');
  };

  const markedDates = Object.fromEntries(
    Object.keys(memos).map(date => [date, {
      selected: true,
      selectedColor: '#70d7c7',
    }])
  );

  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        alert('사진을 업로드하려면 앨범 접근 권한이 필요합니다.');
      }
      await Notifications.requestPermissionsAsync();
    })();
  }, []);

   // 2) **SearchScreen에서 넘어온 plant 감지용 useEffect**
  useEffect(() => {
    const plant = route.params?.plant;
    if (!plant) return;

    // 2-1) 이미지 URL 뽑아내기
    let imageUrl = plant.rtnFileUrl?.split('|')[0] || plant.rtnFileUrl;
    if (!imageUrl.startsWith('http')) {
      imageUrl = `http://nongsaro.go.kr${imageUrl}`;
    }

    // 2-2) 기본값 세팅해서 새 엔트리 만들기
    const newEntry = {
      id: isEditing ? editingId : Date.now().toString() ,
      name: plant.cntntsSj,
      image: imageUrl,
      waterIcon: waterLevels[0].off,
      sunIcon: sunLevels[0].off,
      water: '',          // 나중에 모달에서 채움
      sun: '',          // 나중에 모달에서 채움
      isIotConnected: false,
      wateringInterval: null,
    };

  
    // 2-3) plantData에 추가
    setPlantData(prev => [...prev, newEntry]);

    // 2-4) 중복 추가 방지를 위해 params 초기화
    navigation.setParams({ plant: undefined });
  }, [route.params?.plant]);

  const scheduleWateringNotification = async (days) => {
    const seconds = days * 24 * 60 * 60;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '💧 물 줄 시간이에요!',
        body: `${days}일이 지났어요. 식물에게 물을 주세요!`,
      },
      trigger: { seconds },
    });
  };

  const resetForm = () => {
    setForm({ name: '', water: '', sun: '', image: null });
    setWaterLevel(null);
    setSunLevel(null);
    setIsIotConnected(false);
    setWateringInterval(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled) {
      setForm(prev => ({ ...prev, image: result.assets[0].uri }));
    }
  };

  const addPlant = () => {
    if (form.name && form.water && form.sun && form.image) {
      const newEntry = {
        id: isEditing ? editingId : Date.now().toString(), // 수정 시 기존 id 유지
        name: form.name,
        image: form.image,
        waterIcon: waterLevels.find(item => item.id === form.water)?.on,
        sunIcon: sunLevels.find(item => item.id === form.sun)?.on,
        isIotConnected,
        water: form.water,
        sun: form.sun,
        wateringInterval: wateringInterval
      };

      setPlantData(prev => {
        if (isEditing) {
          // 기존 리스트에서 수정 대상만 업데이트
          return prev.map(p => p.id === editingId ? newEntry : p);
        } else {
          return [...prev, newEntry];
        }
      });

      setModalVisible(false);
      if (wateringInterval && !isEditing) {
        scheduleWateringNotification(wateringInterval);
      }

      resetForm();
      setIsEditing(false);
      setEditingId(null);
    } else {
      alert('모든 정보를 입력해주세요!');
    }
  };
  const openDetailModal = (plant) => {
    setSelectedPlant(plant);
    setDetailVisible(true);
  };

  const renderItem = useCallback(({ item }) => (
    <TouchableOpacity onPress={() => openDetailModal(item)} style={styles.card}>
      <View style={styles.infoContainer}>
        <Image source={{ uri: item.image }} style={styles.imagePlaceholder} />
        <Text style={styles.name}>{item.name}</Text>
      </View>
      <View style={styles.iconsContainer}>
        <Image source={item.waterIcon} style={styles.icon} />
        <Image source={item.sunIcon} style={styles.icon} />
      </View>
    </TouchableOpacity>
  ), []);

  return (
    <View style={styles.container}>
      {/* ⬇️ 헤더 컨테이너 */}
      <View style={styles.header}>
        <Text style={styles.title}>Daily Grow</Text>
        <TouchableOpacity onPress={openAddModal}>
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* ⬇️ 달력 컨테이너 */}
      <View style={styles.calendarContainer}>
      <Calendar
        onDayPress={onDayPress}
        markingType={'custom'} // 이건 선택사항
        markedDates={markedDates}
        theme={{
          todayTextColor: 'red',
          selectedDayBackgroundColor: '#00adf5',
        }}
        firstDay={0}
        dayComponent={({ date, state }) => {
          const dateKey = date.dateString;
          const hasMemo = memos[dateKey];
        
          return (
            <TouchableOpacity onPress={() => onDayPress(date)}>
              <View style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                {hasMemo && (
                  <Image
                    source={require('../../assets/sprout.png')}
                    style={{
                      position: 'absolute',
                      width: 30,
                      height: 30,
                      top: 0,
                      
                    }}
                  />
                )}
                <Text style={{
                  color: state === 'disabled' ? '#ccc' : '#000',
                  fontWeight: dateKey === selectedDate ? 'bold' : 'normal',
                }}>
                  {date.day}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />

        <Modal visible={showModal} transparent={true} animationType="slide">
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalBackdrop}>
              <TouchableWithoutFeedback onPress={() => {}}>
                <View style={styles.modalView}>
                  {selectedDate && (
                    <Text style={styles.modalTitle}>
                      {format(new Date(selectedDate), 'yyyy년 MM월 dd일')} 메모
                    </Text>
                  )}
                  <TextInput
                    multiline
                    style={styles.input}
                    value={memoText}
                    onChangeText={setMemoText}
                    placeholder="일정을 입력하세요"
                  />
                  <View style={styles.buttonRow}>
                    <View style={styles.buttonWrapper}>
                      <Button title="저장" onPress={handleSave} />
                    </View>
                    <View style={styles.buttonWrapper}>
                      <Button title="취소" color="red" onPress={() => setShowModal(false)} />
                    </View>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </View>

      {/* ⬇️ 식물 리스트 컨테이너 */}
      <View style={styles.plantListContainer}>
      <FlatList
        data={plantData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
      />
      </View>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>식물 등록</Text>

            <TouchableOpacity onPress={pickImage} style={styles.imageTouchable}>
              {form.image ? (
                <Image source={{ uri: form.image }} style={styles.imagePreview} />
              ) : (
                <View style={styles.imageButton}>
                  <Ionicons name="image" size={24} color="white" />
                  <Text style={styles.imageButtonText}>식물 사진</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.label}>식물 이름</Text>
            <TextInput
              style={styles.input}
              placeholder="식물 이름"
              value={form.name}
              onChangeText={(text) => setForm(prev => ({ ...prev, name: text }))}
            />

            <Text style={styles.label}>물주기 선택</Text>
            <TouchableOpacity onPress={() => setWateringDayVisible(!wateringDayVisible)} style={styles.selectButton}>
              <Text style={styles.selectButtonText}>{wateringInterval ? `${wateringInterval}일 간격` : '물주기 선택'}</Text>
            </TouchableOpacity>
            {wateringDayVisible && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
                {[1,2,3,4,5,6,7].map(day => (
                  <TouchableOpacity key={day} onPress={() => { setWateringInterval(day); setWateringDayVisible(false); }} style={styles.dayButton}>
                    <Text style={styles.dayText}>{day}일</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <Text style={styles.label}>물 주기</Text>
            <View style={styles.row}>
              {waterLevels.map(item => (
                <TouchableOpacity key={item.id} onPress={() => {
                  setWaterLevel(item.id);
                  setForm(prev => ({ ...prev, water: item.id }));
                }}>
                  <Image source={waterLevel === item.id ? item.on : item.off} style={styles.iconSelectable} />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>일조량</Text>
            <View style={styles.row}>
              {sunLevels.map(item => (
                <TouchableOpacity key={item.id} onPress={() => {
                  setSunLevel(item.id);
                  setForm(prev => ({ ...prev, sun: item.id }));
                }}>
                  <Image source={sunLevel === item.id ? item.on : item.off} style={styles.iconSelectable} />
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.buttonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addButton} onPress={addPlant}>
                <Text style={styles.buttonText}>등록</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={detailVisible} transparent animationType="fade">
        <Pressable style={styles.modalContainer} onPress={() => {
          setDetailVisible(false);
          setShowOptions(false);
        }}>
          <Pressable
            style={[styles.modalContent, { alignItems: 'center' }]}
            onPress={(e) => e.stopPropagation()}
          >

            {/* ⋮ 옵션 버튼 */}
            <TouchableOpacity
              style={styles.optionsButton}
              onPress={() => setShowOptions(prev => !prev)}
            >
              <Ionicons name="ellipsis-vertical" size={24} color="black" />
            </TouchableOpacity>

            {/* 옵션 메뉴 */}
            {showOptions && (
              <View style={styles.optionsMenu}>
                <TouchableOpacity
                  onPress={() => {
                    setShowOptions(false);
                    setModalVisible(true);     // 기존 등록 모달 재사용
                    setDetailVisible(false);
                    setIsEditing(true);              
                    setEditingId(selectedPlant.id); 
                    // 선택된 식물 데이터를 form에 세팅
                    setForm({
                      name: selectedPlant.name,
                      image: selectedPlant.image,
                      water: selectedPlant.water,
                      sun: selectedPlant.sun
                    });
                    setWaterLevel(selectedPlant.water);
                    setSunLevel(selectedPlant.sun);
                    setIsIotConnected(selectedPlant.isIotConnected);
                    setWateringInterval(selectedPlant.wateringInterval);
                  }}
                >
                  <Text style={styles.optionItem}>✏️ 수정</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setPlantData(prev => prev.filter(p => p.id !== selectedPlant?.id));
                    setDetailVisible(false);
                    setShowOptions(false);
                  }}
                >
                  <Text style={styles.optionItem}>🗑️ 삭제</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* 기존 상세 내용 */}
            <Image source={{ uri: selectedPlant?.image }} style={styles.detailImage} />
            <Text style={styles.detailName}>{selectedPlant?.name}</Text>
            <Text style={styles.label}>물주기</Text>
            <Text style={styles.badge}>{selectedPlant?.wateringInterval ?? '설정 안 됨'}일</Text>
            <Text style={styles.label}>물주는 양</Text>
            <Image source={selectedPlant?.waterIcon} style={styles.iconSelectable} />
            <Text style={styles.label}>일조량</Text>
            <Image source={selectedPlant?.sunIcon} style={styles.iconSelectable} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// 스타일 동일 + 추가 스타일 유지
const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#8DE55D'
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, backgroundColor: '#4CAF50', borderRadius: 60, margin: 65,
    marginBottom: 20, width: '90%', alignSelf: 'center'
  },
  title: {
    fontSize: 18, fontWeight: 'bold', color: 'white'
  },
  card: {
    backgroundColor: 'white', borderRadius: 50, padding: 20,
    marginVertical: 12, flexDirection: 'row', alignItems: 'center'
  },
  infoContainer: {
    flexDirection: 'row', alignItems: 'center'
  },
  imagePlaceholder: {
    width: 70, height: 70, borderRadius: 100, backgroundColor: '#CCC',
    marginRight: 20, resizeMode: 'cover'
  },
  name: {
    fontSize: 16, fontWeight: 'bold'
  },
  iconsContainer: {
    flexDirection: 'row', marginLeft: 'auto'
  },
  icon: {
    width: 30, height: 30, resizeMode: 'contain', marginLeft: 10
  },
  modalContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalContent: {
    width: 300, padding: 20, backgroundColor: 'white',
    borderRadius: 20
  },
  modalTitle: {
    fontSize: 18, fontWeight: 'bold', marginBottom: 10
  },
  input: {
    width: '100%', borderWidth: 1, borderColor: '#ccc', padding: 10,
    marginBottom: 10, borderRadius: 5
  },
  modalButtons: {
    flexDirection: 'row', justifyContent: 'space-between', width: '100%'
  },
  cancelButton: {
    flex: 1, backgroundColor: 'red', padding: 10, borderRadius: 5,
    alignItems: 'center', marginRight: 5, marginTop: 10
  },
  addButton: {
    flex: 1, backgroundColor: '#4CAF50', padding: 10,
    borderRadius: 5, alignItems: 'center', marginLeft: 5, marginTop: 10
  },
  buttonText: {
    color: 'white', fontWeight: 'bold'
  },
  imageTouchable: {
    width: '100%', alignItems: 'center', marginBottom: 10
  },
  imagePreview: {
    width: 150, height: 150, borderRadius: 10, resizeMode: 'cover'
  },
  imageButton: {
    backgroundColor: '#CCC', width: '100%', padding: 20,
    borderRadius: 5, alignItems: 'center'
  },
  imageButtonText: {
    marginTop: 10, fontSize: 16, color: 'white'
  },
  label: {
    fontSize: 16, fontWeight: 'bold', marginBottom: 5,
    alignSelf: 'flex-start'
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    width: '100%', marginBottom: 10
  },
  iconSelectable: {
    width: 50, height: 50, marginBottom: 10, resizeMode: 'contain'
  },
  iotContainer: {
    alignItems: 'center', marginVertical: 10
  },
  iotIcon: {
    width: 60, height: 60, resizeMode: 'contain'
  },
  iotText: {
    marginTop: 5, fontSize: 16, fontWeight: 'bold', color: '#333'
  },
  detailImage: {
    width: 160, height: 160, borderRadius: 100, marginBottom: 10
  },
  detailName: {
    fontSize: 20, fontWeight: 'bold', marginTop: 10
  },
  detailDesc: {
    fontSize: 14, color: '#999', marginBottom: 20
  },
  detailText: {
    fontSize: 16, marginBottom: 10
  },
  badge: {
    backgroundColor: '#99BBFF', paddingHorizontal: 12,
    paddingVertical: 5, borderRadius: 15, color: 'white', marginBottom: 10
  },
  selectButton: {
    backgroundColor: '#DDEEFF', padding: 10,
    borderRadius: 20, alignItems: 'center', marginBottom: 10
  },
  selectButtonText: {
    color: '#333', fontWeight: 'bold'
  },
  dayScroll: {
    marginBottom: 10
  },
  dayButton: {
    backgroundColor: '#AACCEE', borderRadius: 15, padding: 10, marginRight: 10
  },
  dayText: {
    color: 'white', fontWeight: 'bold'
  },

  // 달력누를 때 스타일
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    height: 100,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 15,
  },
  buttonWrapper: {
    marginLeft: 10,
  },

  calendarContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    marginHorizontal: 20,
    padding: 10,
    elevation: 4,
    marginBottom: 5,
  },
  plantListContainer: {
    flex: 1,
    marginHorizontal: 20,
    paddingRight: 15,
    paddingLeft: 15,
    paddingBottom: 110
  },
  optionsButton: {
  position: 'absolute',
  top: 10,
  right: 10,
  zIndex: 10,
  },

  optionsMenu: {
    position: 'absolute',
    top: 40,
    right: 10,
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  optionItem: {
    fontSize: 16,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
});