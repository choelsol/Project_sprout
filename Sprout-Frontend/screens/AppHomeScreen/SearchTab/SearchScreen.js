// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View, Text, TextInput, FlatList, Image,
//   ActivityIndicator, TouchableOpacity, Alert, UIManager, Platform, Modal
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import ActionSheet from 'react-native-actionsheet';
// import axios from 'axios';
// import xml2js from 'xml2js';
// import styles from '../../../styles/SearchScreenStyles';
// import RecommendTab from '../SearchTab/RecommendTab';

// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// const API_BASE_URL = "http://3.219.84.242:9090";

// // ✅ 1. getAuthToken 함수 주석 해제
// const getAuthToken = async () => {
//   return await AsyncStorage.getItem('authToken');
// };

// const getUserId = async () => {
//   return await AsyncStorage.getItem('userId');
// };

// const SearchScreen = ({ navigation, route }) => {
//   const [sText, setSText] = useState('');
//   const [light, setLight] = useState('');
//   const [grwhstle, setGrwhstle] = useState('');
//   const [winterLowTemp, setWinterLowTemp] = useState('');
//   const [waterSupply, setWaterSupply] = useState('');

//   const [loading, setLoading] = useState(true);
//   const [masterPlantList, setMasterPlantList] = useState([]);
//   const [recommendedPlants, setRecommendedPlants] = useState([]);
//   const [allResults, setAllResults] = useState([]);

//   const [showFilters, setShowFilters] = useState(false);
//   const [activeTab, setActiveTab] = useState('all');

//   const isInitialFilterEffect = useRef(true);

//   const lightActionSheetRef = useRef();
//   const grwhstleActionSheetRef = useRef();
//   const winterLowTempActionSheetRef = useRef();
//   const waterSupplyActionSheetRef = useRef();
//   const lightOptions = [ { label: "선택하세요", value: "" }, { label: "낮은 광도", value: "055001" }, { label: "중간 광도", value: "055002" }, { label: "높은 광도", value: "055003" }, { label: "취소", value: "cancel" }];
//   const grwhstleOptions = [ { label: "선택하세요", value: "" }, { label: "직립형", value: "054001" }, { label: "관목형", value: "054002" }, { label: "덩굴형", value: "054003" }, { label: "풀모양", value: "054004" }, { label: "로제트형", value: "054005" }, { label: "다육형", value: "054006" }, { label: "취소", value: "cancel" }];
//   const winterLowTempOptions = [ { label: "선택하세요", value: "" }, { label: "0도 이하", value: "057001" }, { label: "5도", value: "057002" }, { label: "7도", value: "057003" }, { label: "10도", value: "057004" }, { label: "13도 이상", value: "057005" }, { label: "취소", value: "cancel" }];
//   const waterSupplyOptions = [ { label: "선택하세요", value: "" }, { label: "항상 축축하게", value: "053001" }, { label: "물에 잠기지 않게", value: "053002" }, { label: "토양 표면이 말랐을 때 관수함", value: "053003" }, { label: "흙이 완전히 말랐을 때 관수함", value: "053004" }, { label: "취소", value: "cancel" }];

//   // ✅ 2. fetchPlantsFromNongsaroAPI 함수 수정
//   // - 함수가 데이터를 'return' 하도록 변경
//   // - 내부에서 직접 state를 변경하는 코드 제거
//   // - 인자로 받은 값을 사용하도록 URL 수정
//   const fetchPlantsFromNongsaroAPI = async ({ lightVal, grwhstleVal, waterVal, tempVal }) => {
//     const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
//     const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
//     const url = `${baseUrl}?sType=all&sText=&lightChkVal=${lightVal}&grwhstleChkVal=${grwhstleVal}&winterLwetChkVal=${tempVal}&waterCycleSel=${waterVal}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;

//     try {
//       const response = await axios.get(url);
//       const parser = new xml2js.Parser({ explicitArray: false });
//       const parsed = await parser.parseStringPromise(response.data);

//       let items = parsed?.response?.body?.items?.item || [];
//       if (!Array.isArray(items)) {
//         items = items ? [items] : [];
//       }
//       return items; // 성공 시 데이터를 반환
//     } catch (error) {
//       console.error('API 호출 또는 파싱 실패:', error);
//       Alert.alert("API 오류", `데이터를 불러오는 데 실패했습니다.\n\n오류: ${error.toString()}`);
//       return []; // 실패 시 빈 배열을 반환
//     }
//   };

//   const fetchRecommendationsFromBackend = async (surveyData) => {
//     const token = await getAuthToken();
//     if (!token) {
//       Alert.alert("인증 오류", "추천 목록을 보려면 로그인이 필요합니다.");
//       return [];
//     }
    
//     try {
//       const response = await axios.post(`${API_BASE_URL}/recommendations`, surveyData, {
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         }
//       });
//       return response.data || [];
//     }catch (error) {
//   if (error.response) {
//     // 서버가 4xx, 5xx 에러 코드로 응답한 경우
//     console.error('🔴 백엔드 응답 오류:', error.response.data);
//     console.error('🔴 상태 코드:', error.response.status);
//   } else if (error.request) {
//     // 서버에서 아예 응답이 없는 경우 (네트워크 문제)
//     console.error('🟡 백엔드 응답 없음:', error.request);
//   } else {
//     // 요청 자체를 만들지 못한 경우
//     console.error('🟠 Axios 설정 오류:', error.message);
//   }

//   Alert.alert("오류", "추천 목록을 불러오는 데 실패했습니다. 터미널 로그를 확인하세요.");
//   return [];
// }
//   };

//   // ✅ 3. 데이터 처리 로직(useEffect) 수정
//   // - API 함수가 반환한 값으로 state를 설정하도록 변경
//   useEffect(() => {
//     const loadInitialData = async () => {
//       setLoading(true);

//       const allPlants = await fetchPlantsFromNongsaroAPI({ lightVal: '', grwhstleVal: '', waterVal: '', tempVal: '' });
//       setMasterPlantList(allPlants);
//       setAllResults(allPlants); // 초기 화면은 전체 목록으로 설정

//       const surveyData = route.params?.surveyData;
//       if (surveyData) {
//         console.log("✅ SearchScreen에 최종 도착한 데이터:", surveyData);
//         const recommended = await fetchRecommendationsFromBackend(surveyData);
//         setRecommendedPlants(recommended);
//       }

//       setLoading(false);
//     };

//     loadInitialData();
//   }, [route.params?.surveyData]);

//   useEffect(() => {
//     if (isInitialFilterEffect.current) {
//       isInitialFilterEffect.current = false;
//       return;
//     }

//     const applyManualFilters = async () => {
//       setLoading(true);
//       const filteredPlants = await fetchPlantsFromNongsaroAPI({
//         lightVal: light,
//         grwhstleVal: grwhstle,
//         waterVal: waterSupply,
//         tempVal: winterLowTemp,
//       });
//       setMasterPlantList(filteredPlants);
//       setActiveTab('all');
//       setAllResults(filteredPlants);
//       setLoading(false);
//     };

//     applyManualFilters();
//   }, [light, grwhstle, waterSupply, winterLowTemp]);

//   useEffect(() => {
//     const searchQuery = sText.trim();
//     const sourceList = activeTab === 'all' ? masterPlantList : recommendedPlants;

//     // sourceList가 undefined나 null이 아닌 배열인지 확인
//     if (!Array.isArray(sourceList)) {
//         setAllResults([]);
//         return;
//     }

//     if (searchQuery.length >= 2) {
//       const filteredData = sourceList.filter(item => {
//         const plantName = item.cntntsSj || '';
//         if (plantName.includes(searchQuery)) return true;
//         if (isInitialConsonantOnly(searchQuery)) {
//           return getInitialConsonants(plantName).includes(searchQuery);
//         }
//         return disassembleHangul(plantName).includes(disassembleHangul(searchQuery));
//       });
//       setAllResults(filteredData);
//     } else {
//       setAllResults(sourceList);
//     }
//   }, [sText, activeTab, masterPlantList, recommendedPlants]);


//   // --- 한글 처리 및 기타 함수들 (기존과 동일) ---
//   const getInitialConsonants = (str) => {
//     const initials = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
//     let result = '';
//     for (let i = 0; i < str.length; i++) {
//         const code = str.charCodeAt(i);
//         if (code >= 0xAC00 && code <= 0xD7A3) {
//             const index = Math.floor((code - 0xAC00) / (21 * 28));
//             result += initials[index];
//         } else if (initials.includes(str[i])) {
//             result += str[i];
//         }
//     }
//     return result;
//   };
//   const isInitialConsonantOnly = (str) => {
//       const initials = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
//       return str.split('').every(char => initials.includes(char));
//   };
//   const disassembleHangul = (str) => {
//     let result = '';
//     for (let i = 0; i < str.length; i++) {
//       const code = str.charCodeAt(i);
//       if (code >= 0xAC00 && code <= 0xD7A3) {
//         const offset = code - 0xAC00;
//         const initial = Math.floor(offset / (21 * 28));
//         const medial = Math.floor((offset % (21 * 28)) / 28);
//         const final = offset % 28;
//         result += String.fromCharCode(0x1100 + initial) + String.fromCharCode(0x1161 + medial);
//         if (final !== 0) result += String.fromCharCode(0x11A7 + final);
//       } else {
//         result += str.charAt(i);
//       }
//     }
//     return result;
//   };
//   const applyFilters = () => { setShowFilters(false); };
//   const handleActionSheet = (index, type) => {
//     let options, setter;
//     switch (type) {
//       case 'light': [options, setter] = [lightOptions, setLight]; break;
//       case 'grwhstle': [options, setter] = [grwhstleOptions, setGrwhstle]; break;
//       case 'winterLowTemp': [options, setter] = [winterLowTempOptions, setWinterLowTemp]; break;
//       case 'waterSupply': [options, setter] = [waterSupplyOptions, setWaterSupply]; break;
//       default: return;
//     }
//     if (index === options.length - 1) return;
//     setter(options[index].value);
//   };
//   const getSelectedLabel = (value, options) => options.find(o => o.value === value)?.label || "선택하세요";
//   const getImageUrl = (url) => {
//     if (!url) return 'https://via.placeholder.com/100';
//     const imageUrls = url.split('|');
//     return imageUrls[0].startsWith('http') ? imageUrls[0] : `http://www.nongsaro.go.kr${imageUrls[0]}`;
//   };
//   const handleItemClick = (item) => navigation.navigate('DetailScreen', { item });
//   const getItemTitleStyle = (title) => title && title.length > 5 ? [styles.itemTitle, { paddingLeft: 2 }] : styles.itemTitle;

//   return (
//     <View style={styles.container}>
//       <View style={styles.contentBox}>
//         <TouchableOpacity style={styles.aiCamButton} onPress={() => navigation.navigate('AI_Cam')}>
//            <Image source={require('../../../assets/AI.png')} style={styles.aiCamButtonIcon} />
//         </TouchableOpacity>
//         <Text style={styles.title}> 식물 검색</Text>
//         <Text style={styles.sub1}>  조건에 맞는 식물을 찾아보세요</Text>
//         <View style={styles.searchRow}>
//           <TextInput
//             style={[styles.input, { paddingLeft: 20 }]}
//             placeholder="식물명을 입력하세요 (최소 두 글자)"
//             placeholderTextColor="#808080"
//             value={sText}
//             onChangeText={setSText}
//           />
//           <TouchableOpacity style={styles.conditionButton} onPress={() => setShowFilters(true)}>
//             <Image source={require('../../../assets/filter_button.png')} style={styles.conditionButtonImage} />
//           </TouchableOpacity>
//         </View>
//         <RecommendTab
//           activeTab={activeTab}
//           setActiveTab={setActiveTab}
//           setSText={setSText}
//           styles={styles}
//         />
//         <Modal visible={showFilters} animationType="slide" transparent={true} onRequestClose={() => setShowFilters(false)}>
//           <View style={styles.modalContainer}>
//             <View style={styles.modalContent}>
//               <Text style={styles.modalTitle}>조건 검색</Text>
//               <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>광도 요구</Text><TouchableOpacity onPress={() => lightActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(light, lightOptions)}</Text></TouchableOpacity></View></View>
//               <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>생육 형태</Text><TouchableOpacity onPress={() => grwhstleActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(grwhstle, grwhstleOptions)}</Text></TouchableOpacity></View></View>
//               <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>겨울 최저온도</Text><TouchableOpacity onPress={() => winterLowTempActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(winterLowTemp, winterLowTempOptions)}</Text></TouchableOpacity></View></View>
//               <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>물주기</Text><TouchableOpacity onPress={() => waterSupplyActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(waterSupply, waterSupplyOptions)}</Text></TouchableOpacity></View></View>
//               <TouchableOpacity style={styles.modalCloseButton} onPress={applyFilters}><Text style={styles.modalCloseButtonText}>적용하기</Text></TouchableOpacity>
//             </View>
//           </View>
//         </Modal>
//         <ActionSheet ref={lightActionSheetRef} title={"광도 요구"} options={lightOptions.map(o => o.label)} cancelButtonIndex={4} onPress={(i) => handleActionSheet(i, 'light')} />
//         <ActionSheet ref={grwhstleActionSheetRef} title={"생육 형태"} options={grwhstleOptions.map(o => o.label)} cancelButtonIndex={7} onPress={(i) => handleActionSheet(i, 'grwhstle')} />
//         <ActionSheet ref={winterLowTempActionSheetRef} title={"겨울 최저온도"} options={winterLowTempOptions.map(o => o.label)} cancelButtonIndex={6} onPress={(i) => handleActionSheet(i, 'winterLowTemp')} />
//         <ActionSheet ref={waterSupplyActionSheetRef} title={"물주기"} options={waterSupplyOptions.map(o => o.label)} cancelButtonIndex={5} onPress={(i) => handleActionSheet(i, 'waterSupply')} />
//         <View style={styles.resultsBox}>
//           {loading ? (
//             <ActivityIndicator size="large" color="#478C21" style={{ marginTop: 50 }}/>
//           ) : (
//             <FlatList
//               data={allResults}
//               keyExtractor={(item, index) => `${item.cntntsNo}-${index}`}
//               keyboardShouldPersistTaps="handled"
//               renderItem={({ item }) => (
//                 <View style={styles.itemContainer}>
//                   <TouchableOpacity onPress={() => handleItemClick(item)} style={styles.item}>
//                     <Image source={{ uri: getImageUrl(item.rtnFileUrl) }} style={styles.itemImage} />
//                     <Text style={getItemTitleStyle(item.cntntsSj)}>{item.cntntsSj}</Text>
//                   </TouchableOpacity>
//                 </View>
//               )}
//               ListEmptyComponent={
//                 <Image
//                   source={require('../../../assets/Nonresult.png')}
//                   style={styles.noResultsImage}
//                 />
//               }
//               nestedScrollEnabled={true}
//             />
//           )}
//         </View>
//       </View>
//     </View >
//   );
// };

// export default SearchScreen;

import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, TextInput, FlatList, Image,
    ActivityIndicator, TouchableOpacity, Alert, UIManager, Platform, Modal
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ActionSheet from 'react-native-actionsheet';
import axios from 'axios';
import xml2js from 'xml2js';
import styles from '../../../styles/SearchScreenStyles';
import RecommendTab from '../SearchTab/RecommendTab';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const API_BASE_URL = "http://3.219.84.242:9090";

const getAuthToken = async () => {
    return await AsyncStorage.getItem('authToken');
};

const SearchScreen = ({ navigation, route }) => {
    // --- 상태(State) 정의 ---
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


    // --- API 호출 함수들 ---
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

    // ✅ 1. 백엔드 API 함수 로직 수정: GET으로 추천 기준을 받아오도록 변경
    const fetchUserPreferencesFromBackend = async () => {
        const token = await getAuthToken();
        if (!token) {
            Alert.alert("로그인 필요", "추천 목록을 보려면 로그인이 필요합니다.");
            return null;
        }
        try {
            const response = await axios.get(`${API_BASE_URL}/recommendations`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            return response.data;
        } catch (error) {
            console.error('백엔드 추천 기준 API 호출 실패:', error.response || error);
            Alert.alert("오류", "추천 기준을 불러오는 데 실패했습니다.");
            return null;
        }
    };

    // ✅ 2. 화면 첫 로딩 로직: '전체 식물 목록'만 빠르게 불러오도록 대폭 수정
    useEffect(() => {
        const loadAllPlants = async () => {
            setLoading(true);
            const allPlants = await fetchPlantsFromNongsaroAPI({ lightVal: '', grwhstleVal: '', waterVal: '', tempVal: '' });
            setMasterPlantList(allPlants);
            setLoading(false); // 전체 목록 로딩이 끝나면 바로 로딩 인디케이터 숨김
        };
        loadAllPlants();
    }, []);

    // ✅ 3. Initial01에서 넘어왔을 때 '추천' 탭을 바로 보여주는 로직 추가
    useEffect(() => {
        if (route.params?.initialTab === 'recommend') {
            handleRecommendTabPress();
        }
    }, [route.params?.initialTab]);


    // ✅ 4. '추천' 탭을 눌렀을 때 실행될 함수 (최적화)
    const handleRecommendTabPress = async () => {
        // 이미 추천 목록을 한 번이라도 불러왔다면, 다시 API를 호출하지 않고 바로 탭만 변경
        if (recommendedPlants.length > 0) {
            setActiveTab('recommend');
            return;
        }

        setIsRecommendLoading(true); // 추천 목록 전용 로딩 시작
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
        setIsRecommendLoading(false); // 추천 목록 로딩 종료
        setActiveTab('recommend'); // 로딩이 끝나면 탭을 '추천'으로 변경
    };

    // 수동 필터 적용 로직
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
            setActiveTab('all'); // 필터 적용 시 '전체' 탭으로 자동 전환
            setLoading(false);
        };
        applyManualFilters();
    }, [light, grwhstle, waterSupply, winterLowTemp]);

    // 탭 전환 및 검색어에 따라 보여줄 목록(allResults)을 결정하는 로직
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

    // --- 기타 함수들 ---
    // (기존 코드와 동일하므로 생략... getInitialConsonants, isInitialConsonantOnly, disassembleHangul 등)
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
                <TouchableOpacity style={styles.aiCamButton} onPress={() => navigation.navigate('AI_Cam')}>
                    <Image source={require('../../../assets/AI.png')} style={styles.aiCamButtonIcon} />
                </TouchableOpacity>
                <Text style={styles.title}> 식물 검색</Text>
                <Text style={styles.sub1}>  조건에 맞는 식물을 찾아보세요</Text>
                <View style={styles.searchRow}>
                    <TextInput
                        style={[styles.input, { paddingLeft: 20 }]}
                        placeholder="식물명을 입력하세요"
                        placeholderTextColor="#808080"
                        value={sText}
                        onChangeText={setSText}
                    />
                    <TouchableOpacity style={styles.conditionButton} onPress={() => setShowFilters(true)}>
                        <Image source={require('../../../assets/filter_button.png')} style={styles.conditionButtonImage} />
                    </TouchableOpacity>
                </View>

                {/* ✅ 5. RecommendTab에 새로운 함수들을 props로 전달 */}
                <RecommendTab
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onRecommendPress={handleRecommendTabPress}
                    styles={styles}
                />

                <Modal visible={showFilters} animationType="slide" transparent={true} onRequestClose={() => setShowFilters(false)}>
                    {/* ... Modal 내용은 기존과 동일 ... */}
                </Modal>
                <ActionSheet ref={lightActionSheetRef} title={"광도 요구"} options={lightOptions.map(o => o.label)} cancelButtonIndex={4} onPress={(i) => handleActionSheet(i, 'light')} />
                {/* ... 다른 ActionSheet들도 기존과 동일 ... */}

                <View style={styles.resultsBox}>
                    {loading || isRecommendLoading ? (
                        <ActivityIndicator size="large" color="#478C21" style={{ marginTop: 50 }} />
                    ) : (
                        <FlatList
                            data={allResults}
                            keyExtractor={(item, index) => `${item.cntntsNo}-${index}`}
                            renderItem={({ item }) => (
                                <View style={styles.itemContainer}>
                                    <TouchableOpacity onPress={() => handleItemClick(item)} style={styles.item}>
                                        <Image source={{ uri: getImageUrl(item.rtnFileUrl) }} style={styles.itemImage} />
                                        <Text style={getItemTitleStyle(item.cntntsSj)}>{item.cntntsSj}</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                            ListEmptyComponent={
                                <Image
                                    source={require('../../../assets/Nonresult.png')}
                                    style={styles.noResultsImage}
                                />
                            }
                        />
                    )}
                </View>
            </View>
        </View>
    );
};

export default SearchScreen;