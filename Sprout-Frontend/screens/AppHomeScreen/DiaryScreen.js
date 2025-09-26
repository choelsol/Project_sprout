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

// 백엔드 API 주소
const API_BASE_URL = "http://3.219.84.242:9090";

// 로그인된 사용자의 인증 토큰을 가져오는 함수
const getAuthToken = async () => {
  return await AsyncStorage.getItem('authToken'); 
};

// ✅ NEW: 로그인한 사용자의 ID를 가져오는 함수
// (주의: 'userId'는 로그인 시 저장하는 실제 키 이름으로 변경해야 합니다)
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

    const loadPlantData = async () => {
        try {
            const token = await getAuthToken();
            if (!token) {
                setPlantData([]); // 로그아웃 시 식물 데이터 초기화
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
  
    // ✅ MODIFIED: AsyncStorage에서 '사용자별' 메모를 불러오는 함수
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

    // ✅ MODIFIED: 앱 시작 시 및 화면 포커스 시 데이터 로딩 (단순화된 구조)
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            loadPlantData();
            loadAllMemos();
        });
        
        (async () => {
            await ImagePicker.requestMediaLibraryPermissionsAsync();
        })();

        return unsubscribe;
    }, [navigation]);

    // SearchScreen에서 식물 정보 받아오기 (기존과 동일)
    useEffect(() => {
        const plant = route.params?.plant;
        if (!plant) return;
        let imageUrl = plant.rtnFileUrl?.split('|')[0] || plant.rtnFileUrl;
        if (!imageUrl.startsWith('http')) {
            imageUrl = `http://nongsaro.go.kr${imageUrl}`;
        }
        setForm({ ...INITIAL_FORM_STATE, name: plant.cntntsSj, image: imageUrl, });
        setModalVisible(true);
        setIsEditing(false);
        navigation.setParams({ plant: undefined });
    }, [route.params?.plant, navigation]);

    // ✅ MODIFIED: 사진(form.image) 유무 검사를 제거하여 사진 등록을 선택사항으로 변경
const handlePlantSubmit = async () => {
    const token = await getAuthToken();
    if (!token) {
        Alert.alert("인증 오류", "로그인이 필요합니다.");
        return;
    }
    // ✅ FIX: !form.image 조건을 제거하여 사진 없이도 등록이 가능하게 함
    if (!form.name || !form.water || !form.sun) {
        Alert.alert('알림', '이름, 물 주는 양, 일조량은 필수 정보입니다!');
        return;
    }

    try {
        const formData = new FormData();

        // 텍스트 데이터를 FormData에 추가
        formData.append('name', form.name);
        formData.append('water_cycle_days', form.wateringInterval);
        formData.append('water_cycle_code', waterIdToCode(form.water));
        formData.append('light_exposure_code', sunIdToCode(form.sun));

        if (form.id) {
            formData.append('id', form.id);
        }

        // (중요) 사용자가 새 이미지를 선택한 경우에만 이미지 '파일'을 FormData에 추가
        // form.image가 null이거나 http로 시작하는 URL이면 파일은 추가되지 않음
        if (form.image && form.image.startsWith('file://')) {
            formData.append('image', {
                uri: form.image,
                name: `photo_${Date.now()}.jpg`,
                type: 'image/jpeg',
            });
        }
        
        // fetch 요청은 그대로 유지합니다.
        // 사진이 있든 없든 multipart/form-data로 보내는 것이 표준 방식이며,
        // 백엔드에서 파일의 존재 여부에 따라 분기 처리하는 것이 올바른 구조입니다.
        const response = await fetch(`${API_BASE_URL}/plants`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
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

    // 식물 삭제 API 연동 (기존과 동일)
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

        // 수정 1: 가장 중요한 인증 수단인 '토큰'의 존재 여부만 확인합니다.
        if (!token) {
            Alert.alert("인증 오류", "로그인이 필요합니다.");
            return;
        }
        
        try {
            // 서버에서 메모 가져오기 (토큰 사용)
            const response = await fetch(`${API_BASE_URL}/growth-logs?date=${dateStr}`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` },
            });

            const memoFromServer = response.ok ? (await response.json()).memo || '' : '';
            setMemoText(memoFromServer);

            // 화면에 즉시 반영
            const newMemos = { ...memos, [dateStr]: memoFromServer };
            setMemos(newMemos);
            
            // 수정 2: userId가 있을 경우에만 로컬 저장소(AsyncStorage)에 저장합니다.
            // 이렇게 하면 userId가 없어도 기능이 멈추지 않습니다.
            const userId = await getUserId();
            if (userId) {
                const storageKey = `memos_${userId}`;
                await AsyncStorage.setItem(storageKey, JSON.stringify(newMemos));
            }

        } catch (e) {
            console.error('Failed to fetch memo.', e);
            // 서버 통신 실패 시, 기존에 저장된 메모라도 보여줍니다.
            setMemoText(memos[dateStr] || '');
        } finally {
            // 정상적으로 모달을 띄웁니다.
            setShowModal(true);
        }
    };

    const handleMemoSave = async () => {
        const token = await getAuthToken();

        // 수정 1: 인증 확인을 토큰으로만 진행합니다.
        if (!token) {
            Alert.alert("인증 오류", "로그인이 필요합니다.");
            return;
        }
        if (!selectedDate) return;

        try {
            // 서버에 메모 저장 (POST 요청)
            const response = await fetch(`${API_BASE_URL}/growth-logs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ memo: memoText, logDate: selectedDate }),
            });
            if (!response.ok) throw new Error('메모 저장에 실패했습니다.');

            // 화면에 즉시 반영
            const newMemos = { ...memos, [selectedDate]: memoText };
            setMemos(newMemos);

            // 수정 2: userId가 있을 경우에만 로컬(AsyncStorage)에 저장합니다.
            const userId = await getUserId();
            if (userId) {
                const storageKey = `memos_${userId}`;
                await AsyncStorage.setItem(storageKey, JSON.stringify(newMemos));
            }

            setShowModal(false);
        } catch(e) {
            Alert.alert('오류', '메모 저장 중 오류가 발생했습니다.');
        }
    };
    
    // 이하 헬퍼 함수 및 렌더링 로직 (기존과 동일)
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

    // JSX 렌더링 (기존과 동일)
    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Daily Grow</Text>
                <TouchableOpacity onPress={openAddModal}>
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Calendar */}
            <View style={styles.calendarContainer}>
                <Calendar
                    onDayPress={onDayPress}
                    theme={{ todayTextColor: 'red' }}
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
                                                opacity: 0.8,
                                            }}
                                        />
                                    )}
                                    <Text style={{
                                        color: state === 'disabled' ? '#ccc' : '#000',
                                        fontWeight: state === 'today' ? 'bold' : 'normal',
                                    }}>
                                        {date.day}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                />
            </View>

            {/* Memo Modal */}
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

            {/* Plant List */}
            <View style={styles.plantListContainer}>
                <FlatList
                    data={plantData}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    ListEmptyComponent={<Text style={styles.emptyListText}>식물을 추가하여 다이어리를 시작하세요!</Text>}
                />
            </View>

            {/* Plant Add/Edit Modal */}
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
            
            {/* Detail Modal */}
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