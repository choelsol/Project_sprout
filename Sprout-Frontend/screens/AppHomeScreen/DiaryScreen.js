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
import * as FileSystem from 'expo-file-system/legacy';
import { Calendar } from 'react-native-calendars';
import { format } from 'date-fns';
import styles from '../../styles/DiaryScreenStyles';

// 백엔드 API 주소
const API_BASE_URL = "http://54.224.76.10:9090";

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
    const [lastTappedDate, setLastTappedDate] = useState(null);
    const [lastTappedTime, setLastTappedTime] = useState(0);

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

    // 모든 메모를 한 번에 불러오는 함수
    const loadAllMemos = async () => {
        const token = await getAuthToken();
        if (!token) return;

        try {
            const response = await fetch(`${API_BASE_URL}/growth-logs/all`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
            });
            if (!response.ok) throw new Error('Failed to fetch all memos.');

            const allMemosFromApi = await response.json();

            const memosObject = {};
            allMemosFromApi.forEach(memo => {
                if (memo.logDate) {
                    const [year, month, day] = memo.logDate;
                    const formattedDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    memosObject[formattedDate] = memo.memo || '';
                }
            });

            setMemos(memosObject);
        } catch (e) {
            console.error('Failed to load all memos from server.', e);
        }
    };

    // 메모 삭제 함수
    const deleteMemo = async () => {
        const token = await getAuthToken();
        if (!token) {
            Alert.alert("인증 오류", "로그인이 필요합니다.");
            return;
        }
        if (!selectedDate) return;

        try {
            const response = await fetch(`${API_BASE_URL}/growth-logs?date=${selectedDate}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
            });

            if (!response.ok) throw new Error('메모 삭제에 실패했습니다.');

            setMemos(prev => {
                const newMemos = { ...prev };
                delete newMemos[selectedDate];
                return newMemos;
            });

            setShowModal(false);
            setMemoText('');
            // 메모 삭제 성공 알림 추가
            Alert.alert('성공', '메모가 삭제되었습니다.'); 
        } catch (e) {
            console.error('Failed to delete memo.', e);
            Alert.alert('오류', '메모 삭제 중 오류가 발생했습니다.');
        }
    };

    // ✅✅ 식물 등록/수정 요청 함수 (핵심 수정 부분)
    const handlePlantSubmit = useCallback(async () => {
        const token = await getAuthToken();
        if (!token) {
            Alert.alert("인증 오류", "로그인이 필요합니다.");
            return;
        }
        
        // 1. 유효성 검사 (이미지 포함 필수)
        if (!form.name || !form.water || !form.sun || !form.image) {
            Alert.alert('알림', '모든 정보를 입력해주세요! (사진 포함)');
            return;
        }

        const plantDto = {
            id: form.id,
            name: form.name,
            waterCycleDays: form.wateringInterval || 0,
            waterCycleCode: waterIdToCode(form.water),
            lightExposureCode: sunIdToCode(form.sun),
            imageUrl: (form.image && !form.image.startsWith('file://')) ? form.image : null
        };

        const formData = new FormData();
        formData.append('dto', new Blob([JSON.stringify(plantDto)], {
            type: 'application/json'
        }));

        if (form.image && form.image.startsWith('file://')) {
            const filename = form.image.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            // 안드로이드 환경에서 type이 너무 구체적이면 오류가 발생할 수 있어 image/* 형태로 조정
            const type = match ? `image/${match[1]}` : `image`; 
            
            // 파일이름에 확장자가 없는 경우 'image/jpeg'를 기본으로 사용 (iOS 호환성 확보)
            const finalType = type === 'image' ? 'image/jpeg' : type; 

            formData.append('imageFile', {
                uri: form.image,
                name: filename,
                type: finalType, // 💡 타입 설정을 조금 더 일반화
            });
            
            console.log(`[File Debug] URI: ${form.image}, Name: ${filename}, Type: ${finalType}`);
        }

        try {
            // ✅✅ 1. Content-Type 헤더 제거: FormData를 사용할 때는 RN이 자동으로 처리하도록 함
            const response = await fetch(`${API_BASE_URL}/plants`, {
                method: 'POST',
                // Content-Type 헤더를 명시적으로 설정하지 않음. 
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData,
            });

            if (!response.ok) {
                const errorText = await response.text();
                // 서버 오류 시 상태 코드와 메시지를 콘솔에 상세히 출력
                console.error(`서버 응답 오류 (HTTP ${response.status}):`, errorText);
                throw new Error(`서버 응답 오류 (HTTP ${response.status})`);
            }
            
            // ✅✅ 2. 성공 알림 추가: 등록이 완료되었음을 사용자에게 명확히 알림 (무반응 문제 해결)
            Alert.alert('성공', `식물 정보가 성공적으로 ${form.id ? '수정' : '등록'}되었습니다.`);
            
            setModalVisible(false);
            resetForm();
            await loadPlantData(); // 목록 새로고침

        } catch (e) {
            console.error(`식물 등록/수정 실패:`, e);
            Alert.alert("요청 실패", `등록 중 오류가 발생했습니다: ${e.message}`);
        }
    }, [form]);

    // 앱 시작 및 화면 포커스 시 데이터 로딩
    useEffect(() => {
        const loadAllData = () => {
            loadPlantData();
            loadAllMemos();
        };

        const unsubscribe = navigation.addListener('focus', loadAllData);

        loadAllData();

        (async () => {
            await ImagePicker.requestMediaLibraryPermissionsAsync();
            await Notifications.requestPermissionsAsync();
        })();

        return unsubscribe;
    }, [navigation]);

    // 날짜 선택 핸들러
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

            // 메모가 삭제되는 경우 (memoText가 비어있을 때) 상태를 업데이트
            if (!memoText) {
                setMemos(prev => {
                    const newMemos = { ...prev };
                    delete newMemos[selectedDate];
                    return newMemos;
                });
            } else {
                setMemos(prev => ({
                    ...prev,
                    [selectedDate]: memoText
                }));
            }

            setShowModal(false);
            // 메모 저장 성공 알림 추가
            Alert.alert('성공', '메모가 저장되었습니다.'); 
        } catch (e) {
            Alert.alert('오류', '메모 저장 중 오류가 발생했습니다.');
        }
    };

    // 캘린더 날짜 컴포넌트
    const renderDayComponent = ({ date, state }) => {
        const dateStr = date.dateString;
        const hasMemo = memos[dateStr] !== undefined && memos[dateStr].trim() !== '';

        return (
            <TouchableOpacity onPress={() => onDayPress(date)}>
                <View style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                    {/* 오늘 날짜이든 아니든 메모가 있을 경우 이모티콘을 표시 */}
                    {hasMemo && (
                        <Image
                            source={require('../../assets/sprout.png')}
                            style={{
                                position: 'absolute',
                                width: 30,
                                height: 30,
                                opacity: 0.8,
                                zIndex: 2, // ✅ 이모티콘을 가장 앞으로 가져옵니다.
                            }}
                        />
                    )}
                    {/* ✅ 수정: 오늘 날짜 스타일과 일반 날짜 스타일을 분리해서 적용 */}
                    {state === 'today' ? (
                        <View style={{...styles.todayContainer, zIndex: 1}}>
                            <Text style={styles.todayText}>{date.day}</Text>
                        </View>
                    ) : (
                        <Text style={{
                            color: state === 'disabled' ? '#d9e1e8' : '#2d4150',
                            fontWeight: 'normal',
                        }}>
                            {date.day}
                        </Text>
                    )}
                </View>
            </TouchableOpacity>
        );
    };
    // 헬퍼 함수들
    const resetForm = () => {
        setForm(INITIAL_FORM_STATE);
        setIsEditing(false);
    };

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

    const openAddModal = () => {
        resetForm();
        setModalVisible(true);
    };

    const openEditModal = (plant) => {
        setIsEditing(true);
        setForm(plant);
        setDetailVisible(false);
        setShowOptions(false);
        setModalVisible(true);
    };

    const openDetailModal = useCallback((plant) => {
        setSelectedPlant(plant);
        setDetailVisible(true);
    }, []);

    // 식물 삭제 함수
    const deletePlant = (plantId) => {
        // 삭제 확인 알림 추가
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
                    } catch (e) {
                        Alert.alert('오류', '삭제 중 오류가 발생했습니다.');
                    }
                },
                style: "destructive"
            }
        ]);
    };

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
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>내 식물 관리</Text>
                    <Text style={styles.subtitle}>새 식물을 등록하고 성장 이야기를 기록해요</Text>
                </View>
                <TouchableOpacity onPress={openAddModal}>
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Calendar */}
            <View style={styles.calendarContainer}>
                <Calendar
                    onDayPress={onDayPress}
                    theme={{
                        monthTextColor: '#344221',
                        arrowColor: '#68876A',
                        textSectionTitleColor: '#344221',
                        todayTextColor: '#FFA726',
                        selectedDayBackgroundColor: '#405623',
                        selectedDayTextColor: '#ffffff',
                        dayTextColor: '#2d4150',
                        textMonthFontWeight: 'bold',
                        textDayFontSize: 16,
                    }} 
                    dayComponent={({ date, state }) => {
                        const dateKey = date.dateString;
                        const hasMemo = memos[dateKey] !== undefined && memos[dateKey].trim() !== '';

                        return (
                            <TouchableOpacity onPress={() => onDayPress(date)}>
                                <View style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                                    {/* ✅ 수정: hasMemo 조건을 여기에 통합 */}
                                    {hasMemo && (
                                        <Image
                                            source={require('../../assets/sprout.png')}
                                            style={{
                                                position: 'absolute',
                                                width: 30,
                                                height: 30,
                                                opacity: 0.8,
                                                zIndex: 2, // 이모티콘이 위로 올라오도록 z-index 설정
                                            }}
                                        />
                                    )}
                                    {/* ✅ 수정: 오늘 날짜 스타일과 일반 날짜 스타일을 분리해서 적용 */}
                                    {state === 'today' ? (
                                        <View style={{...styles.todayContainer, zIndex: 1}}>
                                            <Text style={styles.todayText}>{date.day}</Text>
                                        </View>
                                    ) : (
                                        <Text style={{
                                            color: state === 'disabled' ? '#d9e1e8' : '#2d4150',
                                            fontWeight: 'normal',
                                        }}>
                                            {date.day}
                                        </Text>
                                    )}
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
                            <TextInput
                                multiline
                                style={styles.input}
                                value={memoText}
                                onChangeText={setMemoText}
                                placeholder="오늘의 식물 상태를 기록해보세요."
                            />
                            <View style={styles.buttonRow}>
                                <Button title="저장" onPress={handleMemoSave} />
                                <Button title="취소" color="red" onPress={() => setShowModal(false)} />
                                {memos[selectedDate] && (
                                    <Button title="삭제" color="orange" onPress={() => deleteMemo()} />
                                )}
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
                    ListEmptyComponent={<Text style={styles.emptyListText}>+ 버튼을 눌러 첫 식물을 등록해 보세요!</Text>}
                />
            </View>

            {/* Plant Add/Edit Modal */}
            <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => { setModalVisible(false); resetForm(); }}>
                <View style={styles.modalContainer}>
                    <ScrollView contentContainerStyle={styles.modalContent}>
                        <TouchableOpacity style={styles.closeButton} onPress={() => { setModalVisible(false); resetForm(); }}>
                            <Ionicons name="close" size={24} color="#333" />
                        </TouchableOpacity>
                        <Text style={styles.modalTitle}>{isEditing ? '식물 정보 수정' : '새 식물 등록'}</Text>
                        <TouchableOpacity onPress={pickImage} style={styles.imageTouchable}>
                            {form.image ?
                                <Image source={{ uri: form.image }} style={styles.imagePreview} /> :
                                <View style={styles.imageButton}>
                                    <Ionicons name="image" size={24} color="white" />
                                    <Text style={styles.imageButtonText}>식물 사진</Text>
                                </View>
                            }
                        </TouchableOpacity>
                        <Text style={styles.label}>식물 이름</Text>
                        <TextInput
                            style={styles.input}
                            value={form.name}
                            onChangeText={(text) => setForm(p => ({ ...p, name: text }))}
                        />
                        <Text style={styles.label}>물 주기 간격</Text>
                        <TouchableOpacity onPress={() => setWateringDayVisible(!wateringDayVisible)} style={styles.selectButton}>
                            <Text style={styles.selectButtonText}>
                                {form.wateringInterval ? `${form.wateringInterval}일 간격` : '선택하기'}
                            </Text>
                        </TouchableOpacity>
                        {wateringDayVisible && (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {[1, 2, 3, 4, 5, 6, 7, 10, 14].map(day => (
                                    <TouchableOpacity
                                        key={day}
                                        onPress={() => {
                                            setForm(p => ({ ...p, wateringInterval: day }));
                                            setWateringDayVisible(false);
                                        }}
                                        style={styles.dayButton}
                                    >
                                        <Text style={styles.dayText}>{day}일</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        )}
                        <Text style={styles.label}>급수량</Text>
                        <View style={styles.row}>
                            {waterLevels.map(item => (
                                <TouchableOpacity
                                    key={item.id}
                                    onPress={() => setForm(p => ({ ...p, water: item.id }))}
                                >
                                    <Image
                                        source={form.water === item.id ? item.on : item.off}
                                        style={styles.iconSelectable}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                        <Text style={styles.label}>일조량</Text>
                        <View style={styles.row}>
                            {sunLevels.map(item => (
                                <TouchableOpacity
                                    key={item.id}
                                    onPress={() => setForm(p => ({ ...p, sun: item.id }))}
                                >
                                    <Image
                                        source={form.sun === item.id ? item.on : item.off}
                                        style={styles.iconSelectable}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={styles.addButton}
                                onPress={handlePlantSubmit}
                            >
                                <Text style={styles.buttonText}>{isEditing ? '수정하기' : '등록하기'}</Text>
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
                                <TouchableOpacity onPress={() => openEditModal(selectedPlant)}>
                                    <Text style={styles.optionItem}>✏️ 수정</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => deletePlant(selectedPlant.id)}>
                                    <Text style={styles.optionItem}>🗑️ 삭제</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                        <Image source={{ uri: selectedPlant?.image }} style={styles.detailImage} />
                        <Text style={styles.detailName}>{selectedPlant?.name}</Text>
                        <Text style={styles.label}>물 주는 주기</Text>
                        <Text style={styles.badge}>
                            {selectedPlant?.wateringInterval ? `${selectedPlant.wateringInterval}일` : '설정 안 됨'}
                        </Text>
                        <Text style={styles.label}></Text>
                        <Image
                            source={waterLevels.find(w => w.id === selectedPlant?.water)?.on}
                            style={styles.iconSelectable}
                        />
                        <Text style={styles.label}>일조량</Text>
                        <Image
                            source={sunLevels.find(s => s.id === selectedPlant?.sun)?.on}
                            style={styles.iconSelectable}
                        />
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}