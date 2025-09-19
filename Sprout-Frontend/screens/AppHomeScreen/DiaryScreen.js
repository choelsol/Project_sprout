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
import styles from '../../styles/DiaryScreenStyles';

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
