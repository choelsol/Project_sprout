import React, { useState, useEffect, useCallback } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  Modal,
  TextInput,
  Pressable,
  ScrollView,
  Button,
  TouchableWithoutFeedback,
  Keyboard,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Calendar } from 'react-native-calendars';
import { format } from 'date-fns';
import styles from '../../styles/DiaryScreenStyles';
import { API_BASE_URL } from "../../constants/auth"; // ✅ 중앙 관리 주소 가져오기

// 로그인된 사용자의 인증 토큰을 가져오는 함수
const getAuthToken = async () => {
  return await AsyncStorage.getItem('authToken'); 
};

// 로그인한 사용자의 ID를 가져오는 함수
const getUserId = async () => {
    return await AsyncStorage.getItem('userId');
};

// 상수 정의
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
const INITIAL_FORM_STATE = {
    id: null, name: '', image: null, water: 'a', sun: 'a', wateringInterval: null, isIotConnected: false,
};
const codeMapping = { a: 0, b: 1, c: 2 };
const reverseCodeMapping = { 0: 'a', 1: 'b', 2: 'c' };
const waterIdToCode = (id) => codeMapping[id] ?? 0;
const sunIdToCode = (id) => codeMapping[id] ?? 0;
const waterCodeToId = (code) => reverseCodeMapping[code] ?? 'a';
const sunCodeToId = (code) => reverseCodeMapping[code] ?? 'a';


export default function DiaryScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const [plantData, setPlantData] = useState([]);
    const [memos, setMemos] = useState({});
    const [modalVisible, setModalVisible] = useState(false);
    const [detailVisible, setDetailVisible] = useState(false);
    const [selectedPlant, setSelectedPlant] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM_STATE);
    const [wateringDayVisible, setWateringDayVisible] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');
    const [memoText, setMemoText] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showOptions, setShowOptions] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // ✅ ADDED: 스마트폰 저장소에서 메모를 불러오는 함수입니다.
    const loadAllMemos = async () => {
        const userId = await getUserId();
        if (!userId) {
            setMemos({}); // 로그아웃 시 메모 데이터 초기화
            return;
        }

        const storageKey = `memos_${userId}`; // 사용자별 고유 키 생성
        try {
            const savedMemos = await AsyncStorage.getItem(storageKey);
            if (savedMemos !== null) {
                setMemos(JSON.parse(savedMemos));
            } else {
                setMemos({}); // 해당 사용자의 메모가 아직 없으면 상태를 비워줍니다.
            }
        } catch (e) {
            console.error('Failed to load memos from storage.', e);
        }
    };
    
    const loadPlantData = async () => {
        try {
            const token = await getAuthToken();
            if (!token) {
                setPlantData([]);
                return;
            }
            const response = await fetch(`${API_BASE_URL}/plants`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error('Failed to fetch plants.');
            const plantsFromApi = await response.json();
            const formattedPlants = plantsFromApi.map(plant => ({
                id: plant.id.toString(), name: plant.name, image: plant.imageUrl,
                wateringInterval: plant.waterCycleDays, water: waterCodeToId(plant.waterCycleCode),
                sun: sunCodeToId(plant.lightExposureCode), isIotConnected: false,
            }));
            setPlantData(formattedPlants);
        } catch (e) {
            console.error('Failed to load plant data from server.', e);
        }
    };
  
   // ✅ MODIFIED: multipart/form-data를 사용하도록 수정한 최종 함수
const handlePlantSubmit = async () => {
    const token = await getAuthToken();
    if (!token) {
        Alert.alert("인증 오류", "로그인이 필요합니다.");
        return;
    }
    if (!form.name || !form.water || !form.sun) {
        Alert.alert('알림', '이름, 물 주는 양, 일조량은 필수 정보입니다!');
        return;
    }

    try {
        const formData = new FormData();

        // 1. DTO 데이터를 JSON Blob으로 만들어 FormData에 추가
        const dto = {
            id: form.id ? parseInt(form.id, 10) : null,
            name: form.name,
            water_cycle_days: form.wateringInterval,
            water_cycle_code: waterIdToCode(form.water),
            light_exposure_code: sunIdToCode(form.sun),
        };
        // Blob을 사용해 JSON 데이터를 파일처럼 보냅니다.
        formData.append('dto', new Blob([JSON.stringify(dto)], { type: 'application/json' }));

        // 2. 이미지 파일 자체를 FormData에 추가
        // React Native의 FileSystem이나 image-picker 라이브러리의 파일 객체를 사용합니다.
        if (form.image && form.image.startsWith('file://')) {
            const filename = form.image.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : 'image';
            
            formData.append('imageFile', {
                uri: form.image,
                name: filename,
                type: type,
            });
        }
        
        const url = `${API_BASE_URL}/plants`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData, // ✅ FormData 객체를 body에 직접 전달
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('서버 응답:', errorText);
            throw new Error(errorText);
        }

        Alert.alert('성공', `식물 정보가 성공적으로 ${form.id ? '수정' : '등록'}되었습니다.`);
        setModalVisible(false);
        resetForm();
        await loadPlantData();

    } catch (e) {
        console.error(e);
        Alert.alert("서버 오류", e.message);
    }
};

    const deletePlant = (plantId) => {
        Alert.alert("삭제 확인", "정말로 이 식물을 삭제하시겠습니까?", [
            { text: "취소", style: "cancel" },
            { 
                text: "삭제", 
                onPress: async () => {
                    const token = await getAuthToken();
                    if (!token) {
                        Alert.alert("인증 오류", "로그인이 필요합니다.");
                        return;
                    }
                    try {
                        const response = await fetch(`${API_BASE_URL}/plants/delete?id=${plantId}`, {
                            method: 'POST',
                            headers: { 'Authorization': `Bearer ${token}` },
                        });
                        if (!response.ok) throw new Error('삭제에 실패했습니다.');
                        Alert.alert('성공', '식물이 삭제되었습니다.');
                        setDetailVisible(false);
                        setShowOptions(false);
                        await loadPlantData();
                    } catch(e) {
                        Alert.alert('오류', '삭제 중 오류가 발생했습니다.');
                    }
                },
                style: "destructive"
            }
        ]);
    };
  
    const onDayPress = async (day) => {
        const dateStr = day.dateString;
        setSelectedDate(dateStr);
        const token = await getAuthToken();

        if (!token) {
            Alert.alert("인증 오류", "로그인이 필요합니다.");
            return;
        }
        
        try {
            // 서버에서 해당 날짜의 메모를 가져옵니다.
            const response = await fetch(`${API_BASE_URL}/growth-logs?date=${dateStr}`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` },
            });

            // 가져온 메모 내용을 모달의 입력창에 설정합니다.
            const memoFromServer = response.ok ? (await response.json()).memo || '' : '';
            setMemoText(memoFromServer);

            // ❌ 아래 두 줄을 삭제하여 더 이상 상태를 업데이트하거나 저장하지 않습니다.
            // const newMemos = { ...memos, [dateStr]: memoFromServer };
            // setMemos(newMemos);

        } catch (e) {
            console.error('Failed to fetch memo.', e);
            // 만약 서버 통신에 실패하면, 로컬에 저장된 메모라도 보여줍니다.
            setMemoText(memos[dateStr] || '');
        } finally {
            // 정상적으로 모달을 띄웁니다.
            setShowModal(true);
        }
    };

    const handleMemoSave = async () => {
        const token = await getAuthToken();
        if (!token) {
            Alert.alert("인증 오류", "로그인이 필요합니다.");
            return;
        }
        if (!selectedDate) return;

        try {
            const response = await fetch(`${API_BASE_URL}/growth-logs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ memo: memoText, logDate: selectedDate }),
            });
            if (!response.ok) throw new Error('메모 저장에 실패했습니다.');

            // ✅ functional update 방식으로 상태를 안전하게 업데이트합니다.
            let updatedMemos;
            setMemos(prevMemos => {
                updatedMemos = {
                    ...prevMemos,
                    [selectedDate]: memoText,
                };
                return updatedMemos;
            });

            const userId = await getUserId();
            if (userId) {
                const storageKey = `memos_${userId}`;
                // ✅ 업데이트된 전체 메모 객체를 AsyncStorage에 저장합니다.
                await AsyncStorage.setItem(storageKey, JSON.stringify(updatedMemos));
            }

            setShowModal(false);
        } catch(e) {
            Alert.alert('오류', '메모 저장 중 오류가 발생했습니다.');
        }
    };
    
    const resetForm = () => { setForm(INITIAL_FORM_STATE); setIsEditing(false); };
    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.5,
        });
        if (!result.canceled) {
          setForm(prev => ({ ...prev, image: result.assets[0].uri }));
        }
    };
    const openAddModal = () => { resetForm(); setModalVisible(true); };
    const openEditModal = (plant) => { setIsEditing(true); setForm(plant); setDetailVisible(false); setShowOptions(false); setModalVisible(true); };
    const openDetailModal = useCallback((plant) => { setSelectedPlant(plant); setDetailVisible(true); }, []);
    const renderItem = useCallback(({ item }) => (
        <TouchableOpacity onPress={() => openDetailModal(item)} style={styles.card}>
            <View style={styles.infoContainer}>
                <Image source={{ uri: item.image }} style={styles.imagePlaceholder} />
                <Text style={styles.name}>{item.name}</Text>
            </View>
            <View style={styles.iconsContainer}>
                <Image source={waterLevels.find(w => w.id === item.water)?.on} style={styles.icon} />
                <Image source={sunLevels.find(s => s.id === item.sun)?.on} style={styles.icon} />
            </View>
        </TouchableOpacity>
    ), [openDetailModal]);

    return (
        <View style={styles.container}>
            {/* ✅ 1. 헤더를 제목과 부제목 구조로 수정 */}
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>내 식물 관리</Text>
                    <Text style={styles.subtitle}>새 식물을 등록하고 성장 이야기를 기록해요</Text>
                </View>
                <TouchableOpacity onPress={openAddModal}>
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <View style={styles.calendarContainer}> 
            <Calendar
    onDayPress={onDayPress}
    // ✅ 앱 스타일에 맞게 수정한 theme 속성
    // ✅ 이 theme 객체가 캘린더 '내부'를 디자인합니다.
    theme={{
        // 월/년도 텍스트 색상
        monthTextColor: '#344221',

        // 월 이동 화살표 색상
        arrowColor: '#68876A',

        // 요일(S,M,T,W,T,F,S) 텍스트 색상
        textSectionTitleColor: '#344221', 

        // 선택된 날짜의 동그라미 배경색
        selectedDayBackgroundColor: '#405623',

        // 선택된 날짜의 텍스트 색상
        selectedDayTextColor: '#ffffff',

        // 기본 날짜 텍스트 색상
        dayTextColor: '#2d4150',

        // 폰트 두께나 크기도 조절 가능합니다.
        textMonthFontWeight: 'bold',
        textDayFontSize: 16,
    }}
    dayComponent={({ date, state }) => {
        const dateKey = date.dateString;
        const hasMemo = memos[dateKey];
    
        // ✅ 오늘 날짜('today')일 경우, 우리가 만든 둥근 네모 스타일을 적용합니다.
        if (state === 'today') {
            return (
                <TouchableOpacity onPress={() => onDayPress(date)}>
                    <View style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                        {/* 메모 아이콘은 그대로 유지 */}
                        {hasMemo && (
                            <Image
                                source={require('../../assets/sprout.png')}
                                style={{ position: 'absolute', width: 30, height: 30, opacity: 0.8 }}
                            />
                        )}
                        {/* 오늘 날짜를 위한 특별한 View와 Text */}
                        <View style={styles.todayContainer}>
                            <Text style={styles.todayText}>{date.day}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            );
        }
    
        // ✅ 오늘이 아닌 다른 날짜들은 기존 로직을 그대로 따릅니다.
        return (
            <TouchableOpacity onPress={() => onDayPress(date)}>
                <View style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                    {hasMemo && (
                        <Image
                            source={require('../../assets/sprout.png')}
                            style={{ position: 'absolute', width: 30, height: 30, opacity: 0.8 }}
                        />
                    )}
                    <Text style={{
                        color: state === 'disabled' ? '#d9e1e8' : '#2d4150',
                        fontWeight: 'normal',
                    }}>
                        {date.day}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    }}
    // ===============================================================================
/>


            </View>

            <Modal visible={showModal} transparent={true} animationType="slide" onRequestClose={() => setShowModal(false)}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.modalBackdrop}>
                        <View style={styles.modalView}>
                            {selectedDate && <Text style={styles.modalTitle}>{format(new Date(selectedDate), 'yyyy년 MM월 dd일')} 메모</Text>}
                            <TextInput multiline style={styles.input} value={memoText} onChangeText={setMemoText} placeholder="오늘의 식물 상태를 기록해보세요." />
                            <View style={styles.buttonRow}>
                                <Button title="저장" onPress={handleMemoSave} />
                                <Button title="취소" color="red" onPress={() => setShowModal(false)} />
                            </View>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <View style={styles.plantListContainer}>
                <FlatList
                    data={plantData}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    ListEmptyComponent={<Text style={styles.emptyListText}>이거 왜 안되는 거야야야야</Text>}
                />
            </View>

            <Modal 
              visible={modalVisible} 
              transparent 
              animationType="fade" 
              onRequestClose={() => {
                setModalVisible(false);
                resetForm();
              }}
            >
              <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <View style={styles.modalContainer}>
                  <Pressable onPress={(e) => e.stopPropagation()}>
                    <ScrollView contentContainerStyle={styles.modalContent}>
                      <Text style={styles.modalTitle}>{isEditing ? '식물 정보 수정' : '새 식물 등록'}</Text>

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
                      <TextInput style={styles.input} value={form.name} onChangeText={(text) => setForm(p => ({ ...p, name: text }))} />

                      <Text style={styles.label}>물주기 간격</Text>
                      <TouchableOpacity onPress={() => setWateringDayVisible(!wateringDayVisible)} style={styles.selectButton}>
                        <Text style={styles.selectButtonText}>{form.wateringInterval ? `${form.wateringInterval}일 간격` : '물주기 간격 선택'}</Text>
                      </TouchableOpacity>
                      {wateringDayVisible && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                          {[1, 2, 3, 4, 5, 6, 7, 10, 14].map(day => (
                            <TouchableOpacity key={day} onPress={() => { setForm(p => ({ ...p, wateringInterval: day })); setWateringDayVisible(false); }} style={styles.dayButton}>
                              <Text style={styles.dayText}>{day}일</Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      )}

                      <Text style={styles.label}>물 주는 양</Text>
                      <View style={styles.row}>
                        {waterLevels.map(item => (
                          <TouchableOpacity key={item.id} onPress={() => setForm(p => ({ ...p, water: item.id }))}>
                            <Image source={form.water === item.id ? item.on : item.off} style={styles.iconSelectable} />
                          </TouchableOpacity>
                        ))}
                      </View>
                      
                      <Text style={styles.label}>일조량</Text>
                      <View style={styles.row}>
                        {sunLevels.map(item => (
                          <TouchableOpacity key={item.id} onPress={() => setForm(p => ({ ...p, sun: item.id }))}>
                            <Image source={form.sun === item.id ? item.on : item.off} style={styles.iconSelectable} />
                          </TouchableOpacity>
                        ))}
                      </View>

                      <View style={styles.modalButtons}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => { setModalVisible(false); resetForm(); }}>
                          <Text style={styles.buttonText}>취소</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.addButton} onPress={handlePlantSubmit}>
                          <Text style={styles.buttonText}>{isEditing ? '수정' : '등록'}</Text>
                        </TouchableOpacity>
                      </View>
                    </ScrollView>
                  </Pressable>
                </View>
              </TouchableWithoutFeedback>
            </Modal>
            
            <Modal visible={detailVisible} transparent animationType="fade" onRequestClose={() => setDetailVisible(false)}>
                <Pressable style={styles.modalContainer} onPress={() => setDetailVisible(false)}>
                    <Pressable style={[styles.modalContent, { alignItems: 'center' }]} onPress={(e) => e.stopPropagation()}>
                        <TouchableOpacity style={styles.optionsButton} onPress={() => setShowOptions(p => !p)}>
                            <Ionicons name="ellipsis-vertical" size={24} color="black" />
                        </TouchableOpacity>
                        {showOptions && (
                            <View style={styles.optionsMenu}>
                                <TouchableOpacity onPress={() => openEditModal(selectedPlant)}><Text style={styles.optionItem}>✏️ 수정</Text></TouchableOpacity>
                                <TouchableOpacity onPress={() => deletePlant(selectedPlant.id)}><Text style={styles.optionItem}>🗑️ 삭제</Text></TouchableOpacity>
                            </View>
                        )}
                        <Image source={{ uri: selectedPlant?.image }} style={styles.detailImage} />
                        <Text style={styles.detailName}>{selectedPlant?.name}</Text>
                        <Text style={styles.label}>물주기 간격</Text>
                        <Text style={styles.badge}>{selectedPlant?.wateringInterval ? `${selectedPlant.wateringInterval}일` : '설정 안 됨'}</Text>
                        <Text style={styles.label}>물주는 양</Text>
                        <Image source={waterLevels.find(w => w.id === selectedPlant?.water)?.on} style={styles.iconSelectable} />
                        <Text style={styles.label}>일조량</Text>
                        <Image source={sunLevels.find(s => s.id === selectedPlant?.sun)?.on} style={styles.iconSelectable} />              
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}