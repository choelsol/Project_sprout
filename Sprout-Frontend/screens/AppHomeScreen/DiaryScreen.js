
// import React, { useState, useEffect, useCallback } from 'react';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   Image,
//   FlatList,
//   Modal,
//   TextInput,
//   Pressable,
//   ScrollView,
//   Button,
//   TouchableWithoutFeedback,
//   Keyboard,
//   Alert
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Ionicons } from '@expo/vector-icons';
// import * as ImagePicker from 'expo-image-picker';
// import * as Notifications from 'expo-notifications';
// // // ✅ NEW: 파일 시스템 접근을 위해 expo-file-system import
// // import * as FileSystem from 'expo-file-system';
// // ✅ FIX: 구형 API를 사용하도록 legacy 경로에서 import
// import * as FileSystem from 'expo-file-system/legacy';
// import { Calendar } from 'react-native-calendars';
// import { format } from 'date-fns';
// import styles from '../../styles/DiaryScreenStyles';

// const API_BASE_URL = "http://98.90.112.208:9090"; // 새 EC2 주소

// // 로그인된 사용자의 인증 토큰을 가져오는 함수
// const getAuthToken = async () => {
//   return await AsyncStorage.getItem('authToken'); 
// };

// // 상수 정의
// const waterLevels = [
//     { id: 'a', label: '적어요', off: require('../../assets/water-a-off.png'), on: require('../../assets/water-a-on.png') },
//     { id: 'b', label: '보통이에요', off: require('../../assets/water-b-off.png'), on: require('../../assets/water-b-on.png') },
//     { id: 'c', label: '많아요', off: require('../../assets/water-c-off.png'), on: require('../../assets/water-c-on.png') },
// ];
// const sunLevels = [
//     { id: 'a', label: '적어요', off: require('../../assets/sun-a-off.png'), on: require('../../assets/sun-a-on.png') },
//     { id: 'b', label: '보통이에요', off: require('../../assets/sun-b-off.png'), on: require('../../assets/sun-b-on.png') },
//     { id: 'c', label: '많아요', off: require('../../assets/sun-c-off.png'), on: require('../../assets/sun-c-on.png') },
// ];
// const INITIAL_FORM_STATE = {
//     id: null, name: '', image: null, water: 'a', sun: 'a', wateringInterval: null, isIotConnected: false,
// };

// // API 데이터 형식 <-> 앱 내부 상태 형식 변환 헬퍼
// const codeMapping = { a: 0, b: 1, c: 2 };
// const reverseCodeMapping = { 0: 'a', 1: 'b', 2: 'c' };
// const waterIdToCode = (id) => codeMapping[id] ?? 0;
// const sunIdToCode = (id) => codeMapping[id] ?? 0;
// const waterCodeToId = (code) => reverseCodeMapping[code] ?? 'a';
// const sunCodeToId = (code) => reverseCodeMapping[code] ?? 'a';

// export default function DiaryScreen() {
//     const navigation = useNavigation();
//     const route = useRoute();

//     // 상태 정의
//     const [plantData, setPlantData] = useState([]);
//     const [memos, setMemos] = useState({});
//     const [modalVisible, setModalVisible] = useState(false);
//     const [detailVisible, setDetailVisible] = useState(false);
//     const [selectedPlant, setSelectedPlant] = useState(null);
//     const [form, setForm] = useState(INITIAL_FORM_STATE);
//     const [wateringDayVisible, setWateringDayVisible] = useState(false);
//     const [selectedDate, setSelectedDate] = useState('');
//     const [memoText, setMemoText] = useState('');
//     const [showModal, setShowModal] = useState(false);
//     const [showOptions, setShowOptions] = useState(false);
//     const [isEditing, setIsEditing] = useState(false);

//     // API로부터 식물 데이터를 로드하는 함수
//     const loadPlantData = async () => {
//         try {
//             const token = await getAuthToken();
//             if (!token) {
//                 console.log("로그인이 필요하여 식물 목록을 불러오지 않습니다.");
//                 setPlantData([]);
//                 return;
//             }
//             const response = await fetch(`${API_BASE_URL}/plants`, {
//                 method: 'GET',
//                 headers: { 'Authorization': `Bearer ${token}` },
//             });
//             if (!response.ok) throw new Error('Failed to fetch plants.');
//             const plantsFromApi = await response.json();
//             const formattedPlants = plantsFromApi.map(plant => ({
//                 id: plant.id.toString(), name: plant.name, image: plant.imageUrl,
//                 wateringInterval: plant.waterCycleDays, water: waterCodeToId(plant.waterCycleCode),
//                 sun: sunCodeToId(plant.lightExposureCode), isIotConnected: false,
//             }));
//             setPlantData(formattedPlants);
//         } catch (e) {
//             console.error('Failed to load plant data from server.', e);
//             Alert.alert('오류', '식물 데이터를 불러오는 데 실패했습니다.');
//         }
//     };
  
//     // 앱 시작 시 및 화면 포커스 시 데이터 로딩
//     useEffect(() => {
//         const unsubscribe = navigation.addListener('focus', () => {
//             loadPlantData();
//         });
        
//         (async () => {
//             await ImagePicker.requestMediaLibraryPermissionsAsync();
//             await Notifications.requestPermissionsAsync();
//         })();

//         return unsubscribe;
//     }, [navigation]);

//     // SearchScreen에서 식물 정보 받아오기
//     useEffect(() => {
//         const plant = route.params?.plant;
//         if (!plant) return;
//         let imageUrl = plant.rtnFileUrl?.split('|')[0] || plant.rtnFileUrl;
//         if (!imageUrl.startsWith('http')) {
//             imageUrl = `http://nongsaro.go.kr${imageUrl}`;
//         }
//         setForm({ ...INITIAL_FORM_STATE, name: plant.cntntsSj, image: imageUrl, });
//         setModalVisible(true);
//         setIsEditing(false);
//         navigation.setParams({ plant: undefined });
//     }, [route.params?.plant, navigation]);

//     // ✅ MODIFIED: ID 존재 여부를 직접 확인하여 수정/등록을 처리하는 최종 함수
// const handlePlantSubmit = async () => {
//     const token = await getAuthToken();
//     if (!token) {
//         Alert.alert("인증 오류", "로그인이 필요합니다.");
//         return;
//     }
//     if (!form.name || !form.water || !form.sun || !form.image) {
//         Alert.alert('알림', '모든 정보를 입력해주세요!');
//         return;
//     }

//     try {
//         let imageUrl = form.image;

//         if (imageUrl && imageUrl.startsWith('file://')) {
//             const base64 = await FileSystem.readAsStringAsync(imageUrl, {
//                 encoding: 'base64',
//             });
//             imageUrl = `data:image/jpeg;base64,${base64}`;
//         }
        
//         const requestBody = {
//             name: form.name,
//             image_url: imageUrl,
//             water_cycle_days: form.wateringInterval,
//             water_cycle_code: waterIdToCode(form.water),
//             light_exposure_code: sunIdToCode(form.sun),
//         };

//         // ✅ FIX: isEditing 플래그 대신 form.id의 존재 여부로 수정/등록을 구분합니다.
//         // form 객체에 id가 있으면 (null이 아니면) 수정 요청이므로 id를 포함시킵니다.
//         if (form.id) {
//             requestBody.id = parseInt(form.id, 10);
//         }

//         const response = await fetch(`${API_BASE_URL}/plants`, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
//             body: JSON.stringify(requestBody),
//         });

//         if (!response.ok) {
//             const errorText = await response.text();
//             console.error('서버 응답:', errorText);
//             throw new Error(errorText);
//         }

//         // ✅ isEditing 대신 form.id 존재 여부로 알림 메시지를 구분합니다.
//         Alert.alert('성공', `식물 정보가 성공적으로 ${form.id ? '수정' : '등록'}되었습니다.`);
//         setModalVisible(false);
//         resetForm();
//         await loadPlantData();

//     } catch (e) {
//         console.error(e);
//         Alert.alert("서버 오류", e.message);
//     }
// };

//     // 식물 삭제 API 연동
//     const deletePlant = (plantId) => {
//         Alert.alert("삭제 확인", "정말로 이 식물을 삭제하시겠습니까?", [
//             { text: "취소", style: "cancel" },
//             { 
//                 text: "삭제", 
//                 onPress: async () => {
//                     const token = await getAuthToken();
//                     if (!token) {
//                         Alert.alert("인증 오류", "로그인이 필요합니다.");
//                         return;
//                     }
//                     try {
//                         const response = await fetch(`${API_BASE_URL}/plants/delete?id=${plantId}`, {
//                             method: 'POST',
//                             headers: { 'Authorization': `Bearer ${token}` },
//                         });
//                         if (!response.ok) throw new Error('삭제에 실패했습니다.');
//                         Alert.alert('성공', '식물이 삭제되었습니다.');
//                         setDetailVisible(false);
//                         setShowOptions(false);
//                         await loadPlantData();
//                     } catch(e) {
//                         Alert.alert('오류', '삭제 중 오류가 발생했습니다.');
//                     }
//                 },
//                 style: "destructive"
//             }
//         ]);
//     };
  
//     // 날짜별 식물 메모 조회
//     const onDayPress = async (day) => {
//         const dateStr = day.dateString;
//         setSelectedDate(dateStr);
//         const token = await getAuthToken();
//         if (!token) {
//             Alert.alert("인증 오류", "로그인이 필요합니다.");
//             return;
//         }
//         try {
//             const response = await fetch(`${API_BASE_URL}/growth-logs?date=${dateStr}`, {
//                 method: 'GET',
//                 headers: { 'Authorization': `Bearer ${token}` },
//             });
//             if (response.ok) {
//                 const data = await response.json();
//                 setMemoText(data.memo || '');
//                 setMemos(prev => ({ ...prev, [dateStr]: data.memo || '' }));
//             } else {
//                 setMemoText('');
//             }
//         } catch (e) {
//             setMemoText('');
//         } finally {
//             setShowModal(true);
//         }
//     };

//     // 날짜별 식물 메모 등록
//     const handleMemoSave = async () => {
//         const token = await getAuthToken();
//         if (!token) {
//             Alert.alert("인증 오류", "로그인이 필요합니다.");
//             return;
//         }
//         if (!selectedDate) return;
//         try {
//             const response = await fetch(`${API_BASE_URL}/growth-logs`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
//                 body: JSON.stringify({ memo: memoText, logDate: selectedDate }),
//             });
//             if (!response.ok) throw new Error('메모 저장에 실패했습니다.');
//             setMemos({ ...memos, [selectedDate]: memoText });
//             setShowModal(false);
//         } catch(e) {
//             Alert.alert('오류', '메모 저장 중 오류가 발생했습니다.');
//         }
//     };
    
//     // 이하 헬퍼 함수 및 렌더링 로직
//     const resetForm = () => { setForm(INITIAL_FORM_STATE); setIsEditing(false); };
    
//     const pickImage = async () => {
//         const result = await ImagePicker.launchImageLibraryAsync({
//           allowsEditing: true,
//           aspect: [4, 3],
//           quality: 0.5, // 이미지 품질을 조정하여 Base64 문자열 길이 줄이기
//         });
//         if (!result.canceled) {
//           setForm(prev => ({ ...prev, image: result.assets[0].uri }));
//         }
//     };

//     const openAddModal = () => { resetForm(); setModalVisible(true); };
//     const openEditModal = (plant) => { setIsEditing(true); setForm(plant); setDetailVisible(false); setShowOptions(false); setModalVisible(true); };
//     const openDetailModal = useCallback((plant) => { setSelectedPlant(plant); setDetailVisible(true); }, []);
//     const renderItem = useCallback(({ item }) => (
//         <TouchableOpacity onPress={() => openDetailModal(item)} style={styles.card}>
//             <View style={styles.infoContainer}>
//                 <Image source={{ uri: item.image }} style={styles.imagePlaceholder} />
//                 <Text style={styles.name}>{item.name}</Text>
//             </View>
//             <View style={styles.iconsContainer}>
//                 <Image source={waterLevels.find(w => w.id === item.water)?.on} style={styles.icon} />
//                 <Image source={sunLevels.find(s => s.id === item.sun)?.on} style={styles.icon} />
//             </View>
//         </TouchableOpacity>
//     ), [openDetailModal]);

//     // JSX 렌더링
//     return (
//         <View style={styles.container}>
//             {/* Header */}
//             <View style={styles.header}>
//                 <Text style={styles.title}>Daily Grow</Text>
//                 <TouchableOpacity onPress={openAddModal}>
//                     <Ionicons name="add" size={24} color="white" />
//                 </TouchableOpacity>
//             </View>

//             {/* Calendar */}
//             <View style={styles.calendarContainer}>
//                 <Calendar
//                     onDayPress={onDayPress}
//                     theme={{ todayTextColor: 'red' }}
//                     dayComponent={({ date, state }) => (
//                         <TouchableOpacity onPress={() => onDayPress(date)}>
//                             <View style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
//                                 {memos[date.dateString] && (
//                                     <Image source={require('../../assets/sprout.png')}
//                                         style={{ position: 'absolute', width: 30, height: 30, opacity: 0.8 }} />
//                                 )}
//                                 <Text style={{ color: state === 'disabled' ? '#ccc' : '#000', fontWeight: state === 'today' ? 'bold' : 'normal' }}>
//                                     {date.day}
//                                 </Text>
//                             </View>
//                         </TouchableOpacity>
//                     )}
//                 />
//             </View>

//             {/* Memo Modal */}
//             <Modal visible={showModal} transparent={true} animationType="slide" onRequestClose={() => setShowModal(false)}>
//                 <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
//                     <View style={styles.modalBackdrop}>
//                         <View style={styles.modalView}>
//                             {selectedDate && <Text style={styles.modalTitle}>{format(new Date(selectedDate), 'yyyy년 MM월 dd일')} 메모</Text>}
//                             <TextInput multiline style={styles.input} value={memoText} onChangeText={setMemoText} placeholder="오늘의 식물 상태를 기록해보세요." />
//                             <View style={styles.buttonRow}>
//                                 <Button title="저장" onPress={handleMemoSave} />
//                                 <Button title="취소" color="red" onPress={() => setShowModal(false)} />
//                             </View>
//                         </View>
//                     </View>
//                 </TouchableWithoutFeedback>
//             </Modal>

//             {/* Plant List */}
//             <View style={styles.plantListContainer}>
//                 <FlatList
//                     data={plantData}
//                     renderItem={renderItem}
//                     keyExtractor={(item) => item.id}
//                     ListEmptyComponent={<Text style={styles.emptyListText}>식물을 추가하여 다이어리를 시작하세요!</Text>}
//                 />
//             </View>

//             {/* Plant Add/Edit Modal */}
//             <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => { setModalVisible(false); resetForm(); }}>
//                 <View style={styles.modalContainer}>
//                     <ScrollView contentContainerStyle={styles.modalContent}>
//                         <Text style={styles.modalTitle}>{isEditing ? '식물 정보 수정' : '새 식물 등록'}</Text>
//                         <TouchableOpacity onPress={pickImage} style={styles.imageTouchable}>
//                             {form.image ? <Image source={{ uri: form.image }} style={styles.imagePreview} /> :
//                                 <View style={styles.imageButton}>
//                                     <Ionicons name="image" size={24} color="white" />
//                                     <Text style={styles.imageButtonText}>식물 사진</Text>
//                                 </View>
//                             }
//                         </TouchableOpacity>
//                         <Text style={styles.label}>식물 이름</Text>
//                         <TextInput style={styles.input} value={form.name} onChangeText={(text) => setForm(p => ({ ...p, name: text }))} />
//                         <Text style={styles.label}>물주기 간격</Text>
//                         <TouchableOpacity onPress={() => setWateringDayVisible(!wateringDayVisible)} style={styles.selectButton}>
//                             <Text style={styles.selectButtonText}>{form.wateringInterval ? `${form.wateringInterval}일 간격` : '물주기 간격 선택'}</Text>
//                         </TouchableOpacity>
//                         {wateringDayVisible && (
//                             <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                                 {[1, 2, 3, 4, 5, 6, 7, 10, 14].map(day => (
//                                     <TouchableOpacity key={day} onPress={() => { setForm(p => ({ ...p, wateringInterval: day })); setWateringDayVisible(false); }} style={styles.dayButton}>
//                                         <Text style={styles.dayText}>{day}일</Text>
//                                     </TouchableOpacity>
//                                 ))}
//                             </ScrollView>
//                         )}
//                         <Text style={styles.label}>물 주는 양</Text>
//                         <View style={styles.row}>
//                             {waterLevels.map(item => (
//                                 <TouchableOpacity key={item.id} onPress={() => setForm(p => ({ ...p, water: item.id }))}>
//                                     <Image source={form.water === item.id ? item.on : item.off} style={styles.iconSelectable} />
//                                 </TouchableOpacity>
//                             ))}
//                         </View>
//                         <Text style={styles.label}>일조량</Text>
//                         <View style={styles.row}>
//                             {sunLevels.map(item => (
//                                 <TouchableOpacity key={item.id} onPress={() => setForm(p => ({ ...p, sun: item.id }))}>
//                                     <Image source={form.sun === item.id ? item.on : item.off} style={styles.iconSelectable} />
//                                 </TouchableOpacity>
//                             ))}
//                         </View>
//                         <View style={styles.modalButtons}>
//                             <TouchableOpacity style={styles.cancelButton} onPress={() => { setModalVisible(false); resetForm(); }}>
//                                 <Text style={styles.buttonText}>취소</Text>
//                             </TouchableOpacity>
//                             <TouchableOpacity style={styles.addButton} onPress={handlePlantSubmit}>
//                                 <Text style={styles.buttonText}>{isEditing ? '수정' : '등록'}</Text>
//                             </TouchableOpacity>
//                         </View>
//                     </ScrollView>
//                 </View>
//             </Modal>
            
//             {/* Detail Modal */}
//             <Modal visible={detailVisible} transparent animationType="fade" onRequestClose={() => setDetailVisible(false)}>
//                 <Pressable style={styles.modalContainer} onPress={() => setDetailVisible(false)}>
//                     <Pressable style={[styles.modalContent, { alignItems: 'center' }]} onPress={(e) => e.stopPropagation()}>
//                         <TouchableOpacity style={styles.optionsButton} onPress={() => setShowOptions(p => !p)}>
//                             <Ionicons name="ellipsis-vertical" size={24} color="black" />
//                         </TouchableOpacity>
//                         {showOptions && (
//                             <View style={styles.optionsMenu}>
//                                 <TouchableOpacity onPress={() => openEditModal(selectedPlant)}><Text style={styles.optionItem}>✏️ 수정</Text></TouchableOpacity>
//                                 <TouchableOpacity onPress={() => deletePlant(selectedPlant.id)}><Text style={styles.optionItem}>🗑️ 삭제</Text></TouchableOpacity>
//                             </View>
//                         )}
//                         <Image source={{ uri: selectedPlant?.image }} style={styles.detailImage} />
//                         <Text style={styles.detailName}>{selectedPlant?.name}</Text>
//                         <Text style={styles.label}>물주기 간격</Text>
//                         <Text style={styles.badge}>{selectedPlant?.wateringInterval ? `${selectedPlant.wateringInterval}일` : '설정 안 됨'}</Text>
//                         <Text style={styles.label}>물주는 양</Text>
//                         <Image source={waterLevels.find(w => w.id === selectedPlant?.water)?.on} style={styles.iconSelectable} />
//                         <Text style={styles.label}>일조량</Text>
//                         <Image source={sunLevels.find(s => s.id === selectedPlant?.sun)?.on} style={styles.iconSelectable} />
//                     </Pressable>
//                 </Pressable>
//             </Modal>
//         </View>
//     );
// }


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
import * as Notifications from 'expo-notifications';
// ✅ FIXED: 파일 시스템 접근을 위해 expo-file-system import
import * as FileSystem from 'expo-file-system/legacy';
import { Calendar } from 'react-native-calendars';
import { format } from 'date-fns';
import styles from '../../styles/DiaryScreenStyles';

// 백엔드 API 주소
const API_BASE_URL = "http://98.90.112.208:9090"; // 새 EC2 주소

// 로그인된 사용자의 인증 토큰을 가져오는 함수
const getAuthToken = async () => {
  return await AsyncStorage.getItem('authToken'); 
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

// API 데이터 형식 <-> 앱 내부 상태 형식 변환 헬퍼
const codeMapping = { a: 0, b: 1, c: 2 };
const reverseCodeMapping = { 0: 'a', 1: 'b', 2: 'c' };
const waterIdToCode = (id) => codeMapping[id] ?? 0;
const sunIdToCode = (id) => codeMapping[id] ?? 0;
const waterCodeToId = (code) => reverseCodeMapping[code] ?? 'a';
const sunCodeToId = (code) => reverseCodeMapping[code] ?? 'a';

export default function DiaryScreen() {
    const navigation = useNavigation();
    const route = useRoute();

    // 상태 정의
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

    // API로부터 식물 데이터를 로드하는 함수
    const loadPlantData = async () => {
        try {
            const token = await getAuthToken();
            if (!token) {
                console.log("로그인이 필요하여 식물 목록을 불러오지 않습니다.");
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
            Alert.alert('오류', '식물 데이터를 불러오는 데 실패했습니다.');
        }
    };
  
    // 앱 시작 시 및 화면 포커스 시 데이터 로딩
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            loadPlantData();
        });
        
        (async () => {
            await ImagePicker.requestMediaLibraryPermissionsAsync();
            await Notifications.requestPermissionsAsync();
        })();

        return unsubscribe;
    }, [navigation]);

    // SearchScreen에서 식물 정보 받아오기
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

    // ✅✅✅ 수정된 부분: API 명세에 맞춰 dto(JSON)와 imageFile(File) 전송 ✅✅✅
    const handlePlantSubmit = async () => {
        const token = await getAuthToken();
        if (!token) {
            Alert.alert("인증 오류", "로그인이 필요합니다.");
            return;
        }
        if (!form.name || !form.water || !form.sun) {
            Alert.alert('알림', '식물 이름, 물 주는 양, 일조량은 필수 정보입니다!');
            return;
        }
    
        try {
            const formData = new FormData();
    
            // DTO JSON 객체 생성
            const plantDto = {
                id: form.id ? parseInt(form.id, 10) : undefined, // id가 있을 때만 포함
                name: form.name,
                waterCycleDays: form.wateringInterval,
                waterCycleCode: waterIdToCode(form.water),
                lightExposureCode: sunIdToCode(form.sun),
            };
    
            // 'dto' 키로 DTO JSON을 문자열 형태로 추가
            formData.append('dto', JSON.stringify(plantDto));
    
            // 이미지 파일 추가
            if (form.image) {
                if (form.image.startsWith('file://')) {
                    // 새로 이미지를 선택한 경우 (로컬 파일)
                    const fileInfo = await FileSystem.getInfoAsync(form.image);
                    if (fileInfo.exists) {
                        const fileExtension = form.image.split('.').pop();
                        formData.append('imageFile', {
                            uri: form.image,
                            name: `plant_image.${fileExtension}`,
                            type: `image/${fileExtension === 'jpg' ? 'jpeg' : fileExtension}`,
                        });
                    }
                } else if (form.image.startsWith('http')) {
                    // 기존 이미지를 유지하는 경우 (URL)
                    formData.append('imageUrl', form.image);
                }
            }
    
            const response = await fetch(`${API_BASE_URL}/plants`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    // FormData를 사용하면 'Content-Type': 'multipart/form-data' 헤더가 자동으로 설정됩니다.
                },
                body: formData,
            });
    
            if (!response.ok) {
                const errorText = await response.text();
                console.error('서버 응답 오류:', errorText);
                throw new Error(errorText);
            }
    
            Alert.alert('성공', `식물 정보가 성공적으로 ${form.id ? '수정' : '등록'}되었습니다.`);
            setModalVisible(false);
            resetForm();
            await loadPlantData();
    
        } catch (e) {
            console.error('식물 등록/수정 실패:', e);
            Alert.alert("서버 오류", e.message || "알 수 없는 오류가 발생했습니다.");
        }
    };
    
    // 식물 삭제 API 연동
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
  
    // 날짜별 식물 메모 조회
    const onDayPress = async (day) => {
        const dateStr = day.dateString;
        setSelectedDate(dateStr);
        const token = await getAuthToken();
        if (!token) {
            Alert.alert("인증 오류", "로그인이 필요합니다.");
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/growth-logs?date=${dateStr}`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setMemoText(data.memo || '');
                setMemos(prev => ({ ...prev, [dateStr]: data.memo || '' }));
            } else {
                setMemoText('');
            }
        } catch (e) {
            setMemoText('');
        } finally {
            setShowModal(true);
        }
    };

    // 날짜별 식물 메모 등록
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
            setMemos({ ...memos, [selectedDate]: memoText });
            setShowModal(false);
        } catch(e) {
            Alert.alert('오류', '메모 저장 중 오류가 발생했습니다.');
        }
    };
    
    // 이하 헬퍼 함수 및 렌더링 로직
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

    // JSX 렌더링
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
                    dayComponent={({ date, state }) => (
                        <TouchableOpacity onPress={() => onDayPress(date)}>
                            <View style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                                {memos[date.dateString] && (
                                    <Image source={require('../../assets/sprout.png')}
                                        style={{ position: 'absolute', width: 30, height: 30, opacity: 0.8 }} />
                                )}
                                <Text style={{ color: state === 'disabled' ? '#ccc' : '#000', fontWeight: state === 'today' ? 'bold' : 'normal' }}>
                                    {date.day}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}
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
            <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => { setModalVisible(false); resetForm(); }}>
                <View style={styles.modalContainer}>
                    <ScrollView contentContainerStyle={styles.modalContent}>
                        <Text style={styles.modalTitle}>{isEditing ? '식물 정보 수정' : '새 식물 등록'}</Text>
                        <TouchableOpacity onPress={pickImage} style={styles.imageTouchable}>
                            {form.image ? <Image source={{ uri: form.image }} style={styles.imagePreview} /> :
                                <View style={styles.imageButton}>
                                    <Ionicons name="image" size={24} color="white" />
                                    <Text style={styles.imageButtonText}>식물 사진</Text>
                                </View>
                            }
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
                </View>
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