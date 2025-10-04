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


    const fetchPlantsFromNongsaroAPI = async ({ lightVal, grwhstleVal, waterVal, tempVal }) => {
        // ... (농사로 API 호출 코드는 기존과 동일)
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

    // ✅✅✅ 이 함수를 올바르게 수정했습니다 ✅✅✅
    const fetchUserPreferencesFromBackend = async () => {
        const token = await getAuthToken();
        if (!token) {
            Alert.alert("로그인 필요", "추천 목록을 보려면 로그인이 필요합니다.");
            return null;
        }
        try {
            // GET 방식으로 변경하고, 올바른 엔드포인트를 사용합니다.
            const response = await axios.get(`${API_BASE_URL}/plants/recommendations`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('백엔드 추천 기준 API 호출 실패:', error.response || error);
            Alert.alert("오류", "추천 기준을 불러오는 데 실패했습니다.");
            return null;
        }
    };

    // ... (나머지 useEffect, 핸들러 함수, return 문은 이전 답변과 동일하게 유지)
    useEffect(() => {
        const loadAllPlants = async () => {
            setLoading(true);
            const allPlants = await fetchPlantsFromNongsaroAPI({ lightVal: '', grwhstleVal: '', waterVal: '', tempVal: '' });
            setMasterPlantList(allPlants);
            setLoading(false);
        };
        loadAllPlants();
    }, []);

    useEffect(() => {
        if (route.params?.initialTab === 'recommend') {
            handleRecommendTabPress();
        }
    }, [route.params?.initialTab]);

    const handleRecommendTabPress = async () => {
        if (recommendedPlants.length > 0) {
            setActiveTab('recommend');
            return;
        }
        setIsRecommendLoading(true);
        const userPreferences = await fetchUserPreferencesFromBackend();
        if (userPreferences) {
            const recommended = await fetchPlantsFromNongsaroAPI({
                lightVal: userPreferences.lightChkVal || '',
                grwhstleVal: userPreferences.grwhstleChkVal || '',
                waterVal: userPreferences.waterCycleSel || '',
                tempVal: ''
            });
            setRecommendedPlants(recommended);
        }
        setIsRecommendLoading(false);
        setActiveTab('recommend');
    };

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
                        <FlatList
                            data={allResults}
                            keyExtractor={(item, index) => `${item.cntntsNo}-${index}`}
                            renderItem={({ item }) => (
                                <View style={styles.itemContainer}><TouchableOpacity onPress={() => handleItemClick(item)} style={styles.item}><Image source={{ uri: getImageUrl(item.rtnFileUrl) }} style={styles.itemImage} /><Text style={getItemTitleStyle(item.cntntsSj)}>{item.cntntsSj}</Text></TouchableOpacity></View>
                            )}
                            ListEmptyComponent={<Image source={require('../../../assets/Nonresult.png')} style={styles.noResultsImage} />}
                        />
                    )}
                </View>
            </View>
        </View>
    );
};

export default SearchScreen;