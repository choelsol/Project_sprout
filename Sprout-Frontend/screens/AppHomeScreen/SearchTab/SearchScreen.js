import React, { useState, useEffect, useRef } from 'react';
// ... (임포트는 기존과 동일)
import { View, Text, TextInput, FlatList, Image, ActivityIndicator, TouchableOpacity, Alert, UIManager, Platform, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ActionSheet from 'react-native-actionsheet';
import axios from 'axios';
import xml2js from 'xml2js';
import styles from '../../../styles/SearchScreenStyles';
import RecommendTab from '../SearchTab/RecommendTab';


if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const API_BASE_URL = "http://98.90.112.208:9090"; // 새 EC2 주소

const getAuthToken = async () => {
    return await AsyncStorage.getItem('authToken');
};

const SearchScreen = ({ navigation, route }) => {
    // ... (상태 정의 및 기타 변수들은 기존과 동일)
    const [sText, setSText] = useState('');
    const [light, setLight] = useState('');
    const [grwhstle, setGrwhstle] = useState('');
    const [winterLowTemp, setWinterLowTemp] = useState('');
    const [waterSupply, setWaterSupply] = useState('');
    const [loading, setLoading] = useState(true);
    const [isRecommendLoading, setIsRecommendLoading] = useState(false);
    const [masterPlantList, setMasterPlantList] = useState([]);
    const [recommendedPlants, setRecommendedPlants] = useState([]);
    const [allResults, setAllResults] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const isInitialFilterEffect = useRef(true);
    const lightActionSheetRef = useRef();
    const grwhstleActionSheetRef = useRef();
    const winterLowTempActionSheetRef = useRef();
    const waterSupplyActionSheetRef = useRef();
    const lightOptions = [ { label: "선택하세요", value: "" }, { label: "낮은 광도", value: "055001" }, { label: "중간 광도", value: "055002" }, { label: "높은 광도", value: "055003" }, { label: "취소", value: "cancel" }];
    const grwhstleOptions = [ { label: "선택하세요", value: "" }, { label: "직립형", value: "054001" }, { label: "관목형", value: "054002" }, { label: "덩굴형", value: "054003" }, { label: "풀모양", value: "054004" }, { label: "로제트형", value: "054005" }, { label: "다육형", value: "054006" }, { label: "취소", value: "cancel" }];
    const winterLowTempOptions = [ { label: "선택하세요", value: "" }, { label: "0도 이하", value: "057001" }, { label: "5도", value: "057002" }, { label: "7도", value: "057003" }, { label: "10도", value: "057004" }, { label: "13도 이상", value: "057005" }, { label: "취소", value: "cancel" }];
    const waterSupplyOptions = [ { label: "선택하세요", value: "" }, { label: "항상 축축하게", value: "053001" }, { label: "물에 잠기지 않게", value: "053002" }, { label: "토양 표면이 말랐을 때 관수함", value: "053003" }, { label: "흙이 완전히 말랐을 때 관수함", value: "053004" }, { label: "취소", value: "cancel" }];


    // '전체' 탭 및 '수동 필터'를 위한 농사로 API 호출 함수 (역할 분리)
    const fetchPlantsFromNongsaroAPI = async ({ lightVal, grwhstleVal, waterVal, tempVal }) => {
        const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
        const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
        const url = `${baseUrl}?sType=all&sText=&lightChkVal=${lightVal}&grwhstleChkVal=${grwhstleVal}&winterLwetChkVal=${tempVal}&waterCycleSel=${waterVal}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;
        try {
            const response = await axios.get(url);
            const parser = new xml2js.Parser({ explicitArray: false });
            const parsed = await parser.parseStringPromise(response.data);
            let items = parsed?.response?.body?.items?.item || [];
            return Array.isArray(items) ? items : (items ? [items] : []);
        } catch (error) {
            console.error('농사로 API 호출 실패:', error);
            Alert.alert("API 오류", "농사로 API에서 데이터를 불러오는 데 실패했습니다.");
            return [];
        }
    };

    // ✅ 1. 함수의 이름을 역할에 맞게 '추천 식물 목록'을 받아오는 것으로 변경
    const fetchRecommendedPlantsFromBackend = async () => {
        const token = await getAuthToken();
        if (!token) {
            Alert.alert("로그인 필요", "추천 목록을 보려면 로그인이 필요합니다.");
            return null;
        }
        try {
            console.log("✅ 백엔드에 추천 식물 목록을 요청합니다...");
            const response = await axios.get(`${API_BASE_URL}/plants/recommendations`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            console.log("✅ 백엔드로부터 추천 식물 목록을 받았습니다:", response.data);
            return response.data; // 백엔드가 주는 최종 식물 목록(배열)
        } catch (error) {
            console.error('🔴 백엔드 추천 식물 API 호출 실패:', error.response || error);
            Alert.alert("오류", "추천 식물 목록을 불러오는 데 실패했습니다.");
            return null;
        }
    };

    // 화면 첫 로딩 시 '전체' 탭 목록만 불러오기
    useEffect(() => {
        const loadAllPlants = async () => {
            setLoading(true);
            const allPlants = await fetchPlantsFromNongsaroAPI({ lightVal: '', grwhstleVal: '', waterVal: '', tempVal: '' });
            setMasterPlantList(allPlants);
            setLoading(false);
        };
        loadAllPlants();
    }, []);

    // Initial01에서 이동해왔을 때 '추천' 탭 바로 실행
    useEffect(() => {
        if (route.params?.initialTab === 'recommend') {
            handleRecommendTabPress();
        }
    }, [route.params?.initialTab]);


    // ✅ 2. '추천' 탭 핸들러 로직 수정
    const handleRecommendTabPress = async () => {
        if (recommendedPlants.length > 0) {
            setActiveTab('recommend');
            return;
        }

        setIsRecommendLoading(true);
        
        // 백엔드로부터 '최종 추천 식물 목록'을 직접 받아옴
        const recommended = await fetchRecommendedPlantsFromBackend();

        // 받아온 목록이 유효하다면 (null이 아니고 배열이라면) 바로 상태에 저장
        if (recommended && Array.isArray(recommended)) {
            setRecommendedPlants(recommended);
        }

    // ✅✅ 수정된 부분: 이미지 URL 문자열을 처리하는 함수 추가
    const getRecommendedImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/100';
        const imageUrls = url.split('|');
        return imageUrls[0]; // 첫 번째 URL만 반환
    };
        
        setIsRecommendLoading(false);
        setActiveTab('recommend');
    };

    // (이하 나머지 코드는 모두 기존과 동일합니다)
    // ...
    useEffect(() => {
        if (isInitialFilterEffect.current) {
            isInitialFilterEffect.current = false;
            return;
        }
        const applyManualFilters = async () => {
            setLoading(true);
            const filteredPlants = await fetchPlantsFromNongsaroAPI({
                lightVal: light, grwhstleVal: grwhstle,
                waterVal: waterSupply, tempVal: winterLowTemp,
            });
            setMasterPlantList(filteredPlants);
            setActiveTab('all');
            setLoading(false);
        };
        applyManualFilters();
    }, [light, grwhstle, waterSupply, winterLowTemp]);

    useEffect(() => {
        const sourceList = activeTab === 'all' ? masterPlantList : recommendedPlants;
        const searchQuery = sText.trim().toLowerCase();
        if (!Array.isArray(sourceList)) {
            setAllResults([]);
            return;
        }
        if (searchQuery.length >= 2) {
            const filteredData = sourceList.filter(item => {
                const plantName = (item.cntntsSj || '').toLowerCase();
                return plantName.includes(searchQuery);
            });
            setAllResults(filteredData);
        } else {
            setAllResults(sourceList);
        }
    }, [sText, activeTab, masterPlantList, recommendedPlants]);
    
    const applyFilters = () => { setShowFilters(false); };
    const handleActionSheet = (index, type) => {
        let options, setter;
        switch (type) {
          case 'light': [options, setter] = [lightOptions, setLight]; break;
          case 'grwhstle': [options, setter] = [grwhstleOptions, setGrwhstle]; break;
          case 'winterLowTemp': [options, setter] = [winterLowTempOptions, setWinterLowTemp]; break;
          case 'waterSupply': [options, setter] = [waterSupplyOptions, setWaterSupply]; break;
          default: return;
        }
        if (index === options.length - 1) return;
        setter(options[index].value);
    };
    const getSelectedLabel = (value, options) => options.find(o => o.value === value)?.label || "선택하세요";
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/100';
        const imageUrls = url.split('|');
        return imageUrls[0].startsWith('http') ? imageUrls[0] : `http://www.nongsaro.go.kr${imageUrls[0]}`;
    };
    const handleItemClick = (item) => navigation.navigate('DetailScreen', { item });
    const getItemTitleStyle = (title) => title && title.length > 5 ? [styles.itemTitle, { paddingLeft: 2 }] : styles.itemTitle;


    return (
        <View style={styles.container}>
            <View style={styles.contentBox}>
                <TouchableOpacity style={styles.aiCamButton} onPress={() => navigation.navigate('AI_Cam')}><Image source={require('../../../assets/AI.png')} style={styles.aiCamButtonIcon} /></TouchableOpacity>
                <Text style={styles.title}> 식물 검색</Text>
                <Text style={styles.sub1}>  조건에 맞는 식물을 찾아보세요</Text>
                <View style={styles.searchRow}>
                    <TextInput style={[styles.input, { paddingLeft: 20 }]} placeholder="식물명을 입력하세요" placeholderTextColor="#808080" value={sText} onChangeText={setSText}/>
                    <TouchableOpacity style={styles.conditionButton} onPress={() => setShowFilters(true)}><Image source={require('../../../assets/filter_button.png')} style={styles.conditionButtonImage} /></TouchableOpacity>
                </View>

                <RecommendTab
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onRecommendPress={handleRecommendTabPress}
                    setSText={setSText}
                    styles={styles}
                />

                <Modal visible={showFilters} animationType="slide" transparent={true} onRequestClose={() => setShowFilters(false)}>
                    {/* Modal 내용은 생략 */}
                </Modal>
                <ActionSheet ref={lightActionSheetRef} title={"광도 요구"} options={lightOptions.map(o => o.label)} cancelButtonIndex={4} onPress={(i) => handleActionSheet(i, 'light')} />
                <ActionSheet ref={grwhstleActionSheetRef} title={"생육 형태"} options={grwhstleOptions.map(o => o.label)} cancelButtonIndex={7} onPress={(i) => handleActionSheet(i, 'grwhstle')} />
                <ActionSheet ref={winterLowTempActionSheetRef} title={"겨울 최저온도"} options={winterLowTempOptions.map(o => o.label)} cancelButtonIndex={6} onPress={(i) => handleActionSheet(i, 'winterLowTemp')} />
                <ActionSheet ref={waterSupplyActionSheetRef} title={"물주기"} options={waterSupplyOptions.map(o => o.label)} cancelButtonIndex={5} onPress={(i) => handleActionSheet(i, 'waterSupply')} />

                <View style={styles.resultsBox}>
                    {loading || isRecommendLoading ? (
                        <ActivityIndicator size="large" color="#478C21" style={{ marginTop: 50 }} />
                    ) : (
                        // ✅ FlatList 렌더링 로직 수정
                        <FlatList
                            data={allResults}
                            // ✅ keyExtractor 수정: 두 데이터 소스 모두 지원
                            keyExtractor={(item, index) => item.id ? item.id.toString() : item.cntntsNo ? item.cntntsNo.toString() : index.toString()}
                            renderItem={({ item }) => {
                                // ✅ 렌더링 아이템 조건부 처리
                                if (activeTab === 'recommend') {
                                    // 추천 식물일 경우의 렌더링
                                    return (
                                        <View style={styles.itemContainer}>
                                            <TouchableOpacity onPress={() => handleItemClick(item)} style={styles.item}>
                                                {/* ✅✅ 수정된 부분: getRecommendedImageUrl 함수 사용 */}
                                                <Image source={{ uri: getRecommendedImageUrl(item.imageUrl) }} style={styles.itemImage} />
                                                <Text style={getItemTitleStyle(item.name)}>{item.name}</Text>
                                            </TouchableOpacity>
                                        </View>
                                    );
                                } else {
                                    // 전체 식물일 경우의 렌더링 (기존 로직)
                                    return (
                                        <View style={styles.itemContainer}>
                                            <TouchableOpacity onPress={() => handleItemClick(item)} style={styles.item}>
                                                <Image source={{ uri: getImageUrl(item.rtnFileUrl) }} style={styles.itemImage} />
                                                <Text style={getItemTitleStyle(item.cntntsSj)}>{item.cntntsSj}</Text>
                                            </TouchableOpacity>
                                        </View>
                                    );
                                }
                            }}
                            ListEmptyComponent={<Image source={require('../../../assets/Nonresult.png')} style={styles.noResultsImage} />}
                        />
                    )}
                </View>
            </View>
        </View>
    );
};
export default SearchScreen;

