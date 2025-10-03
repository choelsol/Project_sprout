// // import React, { useState, useEffect, useRef } from 'react';
// // import {
// //   View, Text, TextInput, FlatList, Image,
// //   ActivityIndicator, TouchableOpacity, Alert, UIManager, Platform, Modal
// // } from 'react-native';
// // import ActionSheet from 'react-native-actionsheet';
// // import axios from 'axios';
// // import xml2js from 'xml2js';
// // import styles from '../../../styles/SearchScreenStyles';
// // import RecommendTab from '../SearchTab/RecommendTab';


// // // 안드로이드에서 LayoutAnimation 활성화
// // if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
// //   UIManager.setLayoutAnimationEnabledExperimental(true);
// // }

// // const SearchScreen = ({ navigation, route }) => {
// //   // --- 상태(State) 정의 ---
// //   const [sText, setSText] = useState('');
// //   const [light, setLight] = useState('');
// //   const [grwhstle, setGrwhstle] = useState('');
// //   const [winterLowTemp, setWinterLowTemp] = useState('');
// //   const [waterSupply, setWaterSupply] = useState('');

// //   const [loading, setLoading] = useState(true);
// //   const [masterPlantList, setMasterPlantList] = useState([]); // '전체' 탭을 위한 전체 식물 목록
// //   const [recommendedPlants, setRecommendedPlants] = useState([]); // '추천' 탭을 위한 추천 식물 목록
// //   const [allResults, setAllResults] = useState([]); // 현재 화면에 보여줄 결과 목록

// //   const [showFilters, setShowFilters] = useState(false);
// //   // ✅ 1. activeTab의 기본값을 항상 'all'로 설정합니다.
// //   const [activeTab, setActiveTab] = useState('all');

// //   // ActionSheet Ref
// //   const lightActionSheetRef = useRef();
// //   const grwhstleActionSheetRef = useRef();
// //   const winterLowTempActionSheetRef = useRef();
// //   const waterSupplyActionSheetRef = useRef();
  
// //   // 첫 렌더링 시 수동 필터 API 호출을 막기 위한 Ref
// //   const isInitialFilterEffect = useRef(true);

// //   // --- ActionSheet 옵션 ---
// //   const lightOptions = [ { label: "선택하세요", value: "" }, { label: "낮은 광도", value: "055001" }, { label: "중간 광도", value: "055002" }, { label: "높은 광도", value: "055003" }, { label: "취소", value: "cancel" }];
// //   const grwhstleOptions = [ { label: "선택하세요", value: "" }, { label: "직립형", value: "054001" }, { label: "관목형", value: "054002" }, { label: "덩굴형", value: "054003" }, { label: "풀모양", value: "054004" }, { label: "로제트형", value: "054005" }, { label: "다육형", value: "054006" }, { label: "취소", value: "cancel" }];
// //   const winterLowTempOptions = [ { label: "선택하세요", value: "" }, { label: "0도 이하", value: "057001" }, { label: "5도", value: "057002" }, { label: "7도", value: "057003" }, { label: "10도", value: "057004" }, { label: "13도 이상", value: "057005" }, { label: "취소", value: "cancel" }];
// //   const waterSupplyOptions = [ { label: "선택하세요", value: "" }, { label: "항상 축축하게", value: "053001" }, { label: "물에 잠기지 않게", value: "053002" }, { label: "토양 표면이 말랐을 때 관수함", value: "053003" }, { label: "흙이 완전히 말랐을 때 관수함", value: "053004" }, { label: "취소", value: "cancel" }];


// //   // --- 데이터 로딩 (useEffect) ---

// //   // ✅ 2. 범용 API 호출 함수
// //   const fetchPlantsFromAPI = async ({ lightVal, grwhstleVal, waterVal, tempVal }) => {
// //     const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
// //     const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
// //     const url = `${baseUrl}?sType=all&sText=&lightChkVal=${lightVal}&grwhstleChkVal=${grwhstleVal}&winterLwetChkVal=${tempVal}&waterCycleSel=${waterVal}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;
// //     try {
// //       const response = await axios.get(url);
// //       const parser = new xml2js.Parser({ explicitArray: false });
// //       const parsed = await parser.parseStringPromise(response.data);
// //       let items = parsed?.response?.body?.items?.item || [];
// //       return Array.isArray(items) ? items : (items ? [items] : []);
// //     } catch (error) {
// //       console.error('API 호출 실패:', error);
// //       Alert.alert("오류", "데이터를 불러오는 데 실패했습니다.");
// //       return [];
// //     }
// //   };

// //   // ✅ 3. 컴포넌트 첫 로딩 시 '전체 목록'과 '추천 목록'을 모두 준비하는 useEffect
// //   useEffect(() => {
// //     const loadInitialData = async () => {
// //       setLoading(true);
      
// //       // '전체' 탭을 위해 필터 없는 전체 식물 목록을 항상 가져옵니다.
// //       const allPlants = await fetchPlantsFromAPI({ lightVal: '', grwhstleVal: '', waterVal: '', tempVal: '' });
// //       setMasterPlantList(allPlants);
// //       setAllResults(allPlants); // 초기 화면은 전체 목록으로 설정합니다.

// //       // Initial01에서 온 추천 데이터가 있는지 확인합니다.
// //       const surveyData = route.params?.surveyData;
// //       if (surveyData) {
// //         console.log("✅ SearchScreen에 최종 도착한 데이터:", surveyData);
// //         // 추천 데이터가 있다면, 추천 목록을 가져와 따로 저장해 둡니다.
// //         const recommended = await fetchPlantsFromAPI({
// //           lightVal: surveyData.lightChkVal || '',
// //           grwhstleVal: surveyData.grwhstleChkVal || '',
// //           waterVal: surveyData.waterCycleSel || '',
// //           tempVal: ''
// //         });
// //         setRecommendedPlants(recommended);
// //       }
      
// //       setLoading(false);
// //     };

// //     loadInitialData();
// //   }, [route.params?.surveyData]); // surveyData가 바뀔 때만 다시 실행합니다.

// //   // ✅ 4. 사용자가 직접 필터를 적용했을 때 API를 다시 호출하는 useEffect
// //    useEffect(() => {
// //     if (isInitialFilterEffect.current) {
// //       isInitialFilterEffect.current = false;
// //       return;
// //     }
    
// //     const applyManualFilters = async () => {
// //       setLoading(true);
// //       const filteredPlants = await fetchPlantsFromAPI({
// //         lightVal: light,
// //         grwhstleVal: grwhstle,
// //         waterVal: waterSupply,
// //         tempVal: winterLowTemp,
// //       });
// //       setMasterPlantList(filteredPlants); // 필터링된 결과를 masterList로 업데이트
// //       setActiveTab('all'); // 사용자가 필터 결과를 볼 수 있도록 '전체' 탭으로 강제 이동
// //       setAllResults(filteredPlants);
// //       setLoading(false);
// //     };

// //     applyManualFilters();
// //   }, [light, grwhstle, waterSupply, winterLowTemp]);


// //   // ✅ 5. '탭 전환'이나 '검색어 입력' 시 화면에 보여줄 목록을 결정하는 useEffect
// //   useEffect(() => {
// //     const searchQuery = sText.trim();
// //     // 현재 활성화된 탭에 따라 원본 데이터 목록을 선택합니다.
// //     const sourceList = activeTab === 'all' ? masterPlantList : recommendedPlants;

// //     if (searchQuery.length >= 2) {
// //       // 검색어가 있으면, 선택된 원본 목록에서 필터링합니다.
// //       const filteredData = sourceList.filter(item => {
// //         const plantName = item.cntntsSj || '';
// //         if (plantName.includes(searchQuery)) return true;
// //         if (isInitialConsonantOnly(searchQuery)) {
// //             return getInitialConsonants(plantName).includes(searchQuery);
// //         }
// //         return disassembleHangul(plantName).includes(disassembleHangul(searchQuery));
// //       });
// //       setAllResults(filteredData);
// //     } else {
// //       // 검색어가 없으면, 선택된 원본 목록을 그대로 보여줍니다.
// //       setAllResults(sourceList);
// //     }
// //   }, [sText, activeTab, masterPlantList, recommendedPlants]);

  
// //   // --- 한글 처리 및 기타 함수들 (기존과 동일) ---
// //   const getInitialConsonants = (str) => {
// //     const initials = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
// //     let result = '';
// //     for (let i = 0; i < str.length; i++) {
// //         const code = str.charCodeAt(i);
// //         if (code >= 0xAC00 && code <= 0xD7A3) {
// //             const index = Math.floor((code - 0xAC00) / (21 * 28));
// //             result += initials[index];
// //         } else if (initials.includes(str[i])) {
// //             result += str[i];
// //         }
// //     }
// //     return result;
// //   };
// //   const isInitialConsonantOnly = (str) => {
// //       const initials = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
// //       return str.split('').every(char => initials.includes(char));
// //   };
// //   const disassembleHangul = (str) => {
// //     let result = '';
// //     for (let i = 0; i < str.length; i++) {
// //       const code = str.charCodeAt(i);
// //       if (code >= 0xAC00 && code <= 0xD7A3) {
// //         const offset = code - 0xAC00;
// //         const initial = Math.floor(offset / (21 * 28));
// //         const medial = Math.floor((offset % (21 * 28)) / 28);
// //         const final = offset % 28;
// //         result += String.fromCharCode(0x1100 + initial) + String.fromCharCode(0x1161 + medial);
// //         if (final !== 0) result += String.fromCharCode(0x11A7 + final);
// //       } else {
// //         result += str.charAt(i);
// //       }
// //     }
// //     return result;
// //   };
// //   const applyFilters = () => { setShowFilters(false); };
// //   const handleActionSheet = (index, type) => {
// //     let options, setter;
// //     switch (type) {
// //       case 'light': [options, setter] = [lightOptions, setLight]; break;
// //       case 'grwhstle': [options, setter] = [grwhstleOptions, setGrwhstle]; break;
// //       case 'winterLowTemp': [options, setter] = [winterLowTempOptions, setWinterLowTemp]; break;
// //       case 'waterSupply': [options, setter] = [waterSupplyOptions, setWaterSupply]; break;
// //       default: return;
// //     }
// //     if (index === options.length - 1) return;
// //     setter(options[index].value);
// //   };
// //   const getSelectedLabel = (value, options) => options.find(o => o.value === value)?.label || "선택하세요";
// //   const getImageUrl = (url) => {
// //     if (!url) return 'https://via.placeholder.com/100';
// //     const imageUrls = url.split('|');
// //     return imageUrls[0].startsWith('http') ? imageUrls[0] : `http://nongsaro.go.kr${imageUrls[0]}`;
// //   };
// //   const handleItemClick = (item) => navigation.navigate('DetailScreen', { item });
// //   const getItemTitleStyle = (title) => title && title.length > 5 ? [styles.itemTitle, { paddingLeft: 2 }] : styles.itemTitle;

// //   // --- 렌더링 (JSX) ---
// //   return (
// //     <View style={styles.container}>
// //       <View style={styles.contentBox}>
        
// //         <TouchableOpacity
// //           style={styles.aiCamButton}
// //           onPress={() => navigation.navigate('AI_Cam')}
// //         >
// //            <Image
// //           source={require('../../../assets/AI.png')}
// //           style={styles.aiCamButtonIcon}
// //             />
// //         </TouchableOpacity>

// //         <Text style={styles.title}> 식물 검색</Text>
// //         <Text style={styles.sub1}>  조건에 맞는 식물을 찾아보세요</Text>

// //         <View style={styles.searchRow}>
// //           <TextInput
// //             style={[styles.input, { paddingLeft: 20 }]}
// //             placeholder="식물명을 입력하세요 (최소 두 글자)"
// //             placeholderTextColor="#808080"
// //             value={sText}
// //             onChangeText={setSText}
// //           />
// //           <TouchableOpacity style={styles.conditionButton} onPress={() => setShowFilters(true)}>
// //             <Image
// //                 source={require('../../../assets/filter_button.png')}
// //                 style={styles.conditionButtonImage}
// //             />
// //           </TouchableOpacity>
// //         </View>
        
// //         {/* ✅ 6. RecommendTab에 필요한 props만 간단하게 넘겨줍니다. */}
// //         <RecommendTab
// //           activeTab={activeTab}
// //           setActiveTab={setActiveTab}
// //           setSText={setSText}
// //           styles={styles}
// //         />

// //         <Modal visible={showFilters} animationType="slide" transparent={true} onRequestClose={() => setShowFilters(false)}>
// //           <View style={styles.modalContainer}>
// //             <View style={styles.modalContent}>
// //               <Text style={styles.modalTitle}>조건 검색</Text>
// //               <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>광도 요구</Text><TouchableOpacity onPress={() => lightActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(light, lightOptions)}</Text></TouchableOpacity></View></View>
// //               <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>생육 형태</Text><TouchableOpacity onPress={() => grwhstleActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(grwhstle, grwhstleOptions)}</Text></TouchableOpacity></View></View>
// //               <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>겨울 최저온도</Text><TouchableOpacity onPress={() => winterLowTempActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(winterLowTemp, winterLowTempOptions)}</Text></TouchableOpacity></View></View>
// //               <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>물주기</Text><TouchableOpacity onPress={() => waterSupplyActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(waterSupply, waterSupplyOptions)}</Text></TouchableOpacity></View></View>
// //               <TouchableOpacity style={styles.modalCloseButton} onPress={applyFilters}><Text style={styles.modalCloseButtonText}>적용하기</Text></TouchableOpacity>
// //             </View>
// //           </View>
// //         </Modal>

// //         <ActionSheet ref={lightActionSheetRef} title={"광도 요구"} options={lightOptions.map(o => o.label)} cancelButtonIndex={4} onPress={(i) => handleActionSheet(i, 'light')} />
// //         <ActionSheet ref={grwhstleActionSheetRef} title={"생육 형태"} options={grwhstleOptions.map(o => o.label)} cancelButtonIndex={7} onPress={(i) => handleActionSheet(i, 'grwhstle')} />
// //         <ActionSheet ref={winterLowTempActionSheetRef} title={"겨울 최저온도"} options={winterLowTempOptions.map(o => o.label)} cancelButtonIndex={6} onPress={(i) => handleActionSheet(i, 'winterLowTemp')} />
// //         <ActionSheet ref={waterSupplyActionSheetRef} title={"물주기"} options={waterSupplyOptions.map(o => o.label)} cancelButtonIndex={5} onPress={(i) => handleActionSheet(i, 'waterSupply')} />

// //         <View style={styles.resultsBox}>
// //           {loading ? (
// //             <ActivityIndicator size="large" color="#478C21" style={{ marginTop: 50 }}/>
// //           ) : (
// //             <FlatList
// //               data={allResults}
// //               keyExtractor={(item, index) => `${item.cntntsNo}-${index}`}
// //               keyboardShouldPersistTaps="handled"
// //               renderItem={({ item }) => (
// //                 <View style={styles.itemContainer}>
// //                   <TouchableOpacity onPress={() => handleItemClick(item)} style={styles.item}>
// //                     <Image source={{ uri: getImageUrl(item.rtnFileUrl) }} style={styles.itemImage} />
// //                     <Text style={getItemTitleStyle(item.cntntsSj)}>{item.cntntsSj}</Text>
// //                   </TouchableOpacity>
// //                 </View>
// //               )}
// //               ListEmptyComponent={
// //                 <Image
// //                   source={require('../../../assets/Nonresult.png')}
// //                   style={styles.noResultsImage}
// //                 />
// //               }
// //               nestedScrollEnabled={true}
// //             />
// //           )}
// //         </View>
// //       </View>
// //     </View >
// //   );
// // };

// // export default SearchScreen;

// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View, Text, TextInput, FlatList, Image,
//   ActivityIndicator, TouchableOpacity, Alert, UIManager, Platform, Modal
// } from 'react-native';
// // ✅ 1. AsyncStorage import 추가
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import ActionSheet from 'react-native-actionsheet';
// import axios from 'axios';
// import xml2js from 'xml2js';
// import styles from '../../../styles/SearchScreenStyles';
// import RecommendTab from '../SearchTab/RecommendTab';


// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// // ✅ 2. 백엔드 API 주소 및 인증 관련 함수 추가
// const API_BASE_URL = "http://3.219.84.242:9090";

// // 로그인된 사용자의 인증 토큰을 가져오는 함수
// const getAuthToken = async () => {
//   return await AsyncStorage.getItem('authToken'); 
// };

// // 로그인한 사용자의 ID를 가져오는 함수 (필요시 사용)
// const getUserId = async () => {
//     return await AsyncStorage.getItem('userId');
// };

// const SearchScreen = ({ navigation, route }) => {
//   // --- 상태(State) 정의 ---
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

//   // --- ActionSheet Ref 및 옵션 (기존과 동일) ---
//   const lightActionSheetRef = useRef();
//   const grwhstleActionSheetRef = useRef();
//   const winterLowTempActionSheetRef = useRef();
//   const waterSupplyActionSheetRef = useRef();
//   const lightOptions = [ { label: "선택하세요", value: "" }, { label: "낮은 광도", value: "055001" }, { label: "중간 광도", value: "055002" }, { label: "높은 광도", value: "055003" }, { label: "취소", value: "cancel" }];
//   const grwhstleOptions = [ { label: "선택하세요", value: "" }, { label: "직립형", value: "054001" }, { label: "관목형", value: "054002" }, { label: "덩굴형", value: "054003" }, { label: "풀모양", value: "054004" }, { label: "로제트형", value: "054005" }, { label: "다육형", value: "054006" }, { label: "취소", value: "cancel" }];
//   const winterLowTempOptions = [ { label: "선택하세요", value: "" }, { label: "0도 이하", value: "057001" }, { label: "5도", value: "057002" }, { label: "7도", value: "057003" }, { label: "10도", value: "057004" }, { label: "13도 이상", value: "057005" }, { label: "취소", value: "cancel" }];
//   const waterSupplyOptions = [ { label: "선택하세요", value: "" }, { label: "항상 축축하게", value: "053001" }, { label: "물에 잠기지 않게", value: "053002" }, { label: "토양 표면이 말랐을 때 관수함", value: "053003" }, { label: "흙이 완전히 말랐을 때 관수함", value: "053004" }, { label: "취소", value: "cancel" }];


//   // --- 데이터 로딩 함수 ---

//   // (농사로 API) 전체 식물 또는 필터링된 식물 목록을 가져오는 함수
//   const fetchPlantsFromNongsaroAPI = async ({ lightVal, grwhstleVal, waterVal, tempVal }) => {
//     const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
//     const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
//     const url = `${baseUrl}?sType=all&sText=&lightChkVal=${lightVal}&grwhstleChkVal=${grwhstleVal}&winterLwetChkVal=${tempVal}&waterCycleSel=${waterVal}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;
//     try {
//       const response = await axios.get(url);
//       const parser = new xml2js.Parser({ explicitArray: false });
//       const parsed = await parser.parseStringPromise(response.data);
//       let items = parsed?.response?.body?.items?.item || [];
//       return Array.isArray(items) ? items : (items ? [items] : []);
//     } catch (error) {
//       console.error('농사로 API 호출 실패:', error);
//       Alert.alert("오류", "데이터를 불러오는 데 실패했습니다.");
//       return [];
//     }
//   };

//   // ✅ 3. (신규) 백엔드 서버에서 추천 식물 목록을 가져오는 함수
//   const fetchRecommendationsFromBackend = async (surveyData) => {
//     const token = await getAuthToken();
//     if (!token) {
//         Alert.alert("인증 오류", "추천 목록을 보려면 로그인이 필요합니다.");
//         return [];
//     }
    
//     try {
//         // surveyData를 body에 담아 POST 요청을 보냅니다.
//         const response = await axios.post(`${API_BASE_URL}/recommendations`, surveyData, {
//             headers: {
//                 'Authorization': `Bearer ${token}`,
//                 'Content-Type': 'application/json'
//             }
//         });
//         // 백엔드에서 받은 식물 배열 데이터를 반환합니다.
//         return response.data || [];
//     } catch (error) {
//         console.error('백엔드 추천 API 호출 실패:', error);
//         Alert.alert("오류", "추천 목록을 불러오는 데 실패했습니다.");
//         return [];
//     }
//   };


//   // --- 데이터 로딩 로직 (useEffect) ---
  
//   // 컴포넌트 첫 로딩 시 '전체 목록'과 '추천 목록'을 모두 준비
//   useEffect(() => {
//     const loadInitialData = async () => {
//       setLoading(true);
      
//       const allPlants = await fetchPlantsFromNongsaroAPI({ lightVal: '', grwhstleVal: '', waterVal: '', tempVal: '' });
//       setMasterPlantList(allPlants);
//       setAllResults(allPlants);

//       const surveyData = route.params?.surveyData;
//       if (surveyData) {
//         console.log("✅ SearchScreen에 최종 도착한 데이터:", surveyData);
//         // ✅ 4. surveyData가 있으면, 백엔드 API를 호출하여 추천 목록을 가져옵니다.
//         const recommended = await fetchRecommendationsFromBackend(surveyData);
//         setRecommendedPlants(recommended);
//       }
      
//       setLoading(false);
//     };

//     loadInitialData();
//   }, [route.params?.surveyData]);

//   // 사용자가 직접 필터를 적용했을 때 API를 다시 호출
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

//   // '탭 전환'이나 '검색어 입력' 시 화면에 보여줄 목록을 결정
//   useEffect(() => {
//     const searchQuery = sText.trim();
//     const sourceList = activeTab === 'all' ? masterPlantList : recommendedPlants;

//     if (searchQuery.length >= 2) {
//       const filteredData = sourceList.filter(item => {
//         const plantName = item.cntntsSj || '';
//         if (plantName.includes(searchQuery)) return true;
//         if (isInitialConsonantOnly(searchQuery)) {
//             return getInitialConsonants(plantName).includes(searchQuery);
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

//   // --- 렌더링 (JSX) ---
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
// ✅ 1. AsyncStorage import 추가
import AsyncStorage from '@react-native-async-storage/async-storage';
import ActionSheet from 'react-native-actionsheet';
import axios from 'axios';
import xml2js from 'xml2js';
import styles from '../../../styles/SearchScreenStyles';
import RecommendTab from '../SearchTab/RecommendTab';


if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ✅ 2. 백엔드 API 주소 및 인증 관련 함수 추가
const API_BASE_URL = "http://3.219.84.242:9090";

// 로그인된 사용자의 인증 토큰을 가져오는 함수
const getAuthToken = async () => {
  return await AsyncStorage.getItem('authToken'); 
};

// 로그인한 사용자의 ID를 가져오는 함수 (필요시 사용)
const getUserId = async () => {
    return await AsyncStorage.getItem('userId');
};

const SearchScreen = ({ navigation, route }) => {
  // --- 상태(State) 정의 ---
  const [sText, setSText] = useState('');
  const [light, setLight] = useState('');
  const [grwhstle, setGrwhstle] = useState('');
  const [winterLowTemp, setWinterLowTemp] = useState('');
  const [waterSupply, setWaterSupply] = useState('');

  const [loading, setLoading] = useState(true);
  const [masterPlantList, setMasterPlantList] = useState([]);
  const [recommendedPlants, setRecommendedPlants] = useState([]);
  const [allResults, setAllResults] = useState([]);

  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  
  const isInitialFilterEffect = useRef(true);

  // --- ActionSheet Ref 및 옵션 (기존과 동일) ---
  const lightActionSheetRef = useRef();
  const grwhstleActionSheetRef = useRef();
  const winterLowTempActionSheetRef = useRef();
  const waterSupplyActionSheetRef = useRef();
  const lightOptions = [ { label: "선택하세요", value: "" }, { label: "낮은 광도", value: "055001" }, { label: "중간 광도", value: "055002" }, { label: "높은 광도", value: "055003" }, { label: "취소", value: "cancel" }];
  const grwhstleOptions = [ { label: "선택하세요", value: "" }, { label: "직립형", value: "054001" }, { label: "관목형", value: "054002" }, { label: "덩굴형", value: "054003" }, { label: "풀모양", value: "054004" }, { label: "로제트형", value: "054005" }, { label: "다육형", value: "054006" }, { label: "취소", value: "cancel" }];
  const winterLowTempOptions = [ { label: "선택하세요", value: "" }, { label: "0도 이하", value: "057001" }, { label: "5도", value: "057002" }, { label: "7도", value: "057003" }, { label: "10도", value: "057004" }, { label: "13도 이상", value: "057005" }, { label: "취소", value: "cancel" }];
  const waterSupplyOptions = [ { label: "선택하세요", value: "" }, { label: "항상 축축하게", value: "053001" }, { label: "물에 잠기지 않게", value: "053002" }, { label: "토양 표면이 말랐을 때 관수함", value: "053003" }, { label: "흙이 완전히 말랐을 때 관수함", value: "053004" }, { label: "취소", value: "cancel" }];


  // --- 데이터 로딩 함수 ---

  // (농사로 API) 전체 식물 또는 필터링된 식물 목록을 가져오는 함수
  const fetchPlantsFromNongsaroAPI = async ({ lightVal, grwhstleVal, waterVal, tempVal }) => {
    const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
    const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
<<<<<<< HEAD
    const url = `${baseUrl}?sType=all&sText=&lightChkVal=${light}&grwhstleChkVal=${grwhstle}&winterLwetChkVal=${winterLowTemp}&waterCycleSel=${waterSupply}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;
    
    try {
        // XML 데이터를 받아옵니다.
        const response = await axios.get(url);
        
        // xml2js를 사용하여 XML을 JSON으로 변환합니다.
        const parser = new xml2js.Parser({ explicitArray: false });
        const parsed = await parser.parseStringPromise(response.data);

        let items = parsed?.response?.body?.items?.item || [];
        if (!Array.isArray(items)) {
            items = items ? [items] : [];
        }
        setMasterPlantList(items);
        setAllResults(items);
    } catch (error) {
        console.error('API 호출 또는 파싱 실패:', error);
        Alert.alert("API 오류", `데이터를 불러오는 데 실패했습니다.\n\n오류: ${error.toString()}`);
        setMasterPlantList([]); // 에러 발생 시 리스트를 비웁니다.
    } finally {
        setLoading(false); // try/catch/finally 구문으로 로딩 상태를 확실히 관리합니다.
=======
    const url = `${baseUrl}?sType=all&sText=&lightChkVal=${lightVal}&grwhstleChkVal=${grwhstleVal}&winterLwetChkVal=${tempVal}&waterCycleSel=${waterVal}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;
    try {
      const response = await axios.get(url);
      const parser = new xml2js.Parser({ explicitArray: false });
      const parsed = await parser.parseStringPromise(response.data);
      let items = parsed?.response?.body?.items?.item || [];
      return Array.isArray(items) ? items : (items ? [items] : []);
    } catch (error) {
      console.error('농사로 API 호출 실패:', error);
      Alert.alert("오류", "데이터를 불러오는 데 실패했습니다.");
      return [];
>>>>>>> 452bc3b98d48ac044afbadc43df95146d03d12b5
    }
  };

  // ✅ 3. (신규) 백엔드 서버에서 추천 식물 목록을 가져오는 함수
  const fetchRecommendationsFromBackend = async (surveyData) => {
    const token = await getAuthToken();
    if (!token) {
        Alert.alert("인증 오류", "추천 목록을 보려면 로그인이 필요합니다.");
        return [];
    }
    
    try {
        // surveyData를 body에 담아 POST 요청을 보냅니다.
        const response = await axios.post(`${API_BASE_URL}/recommendations`, surveyData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        // 백엔드에서 받은 식물 배열 데이터를 반환합니다.
        return response.data || [];
    } catch (error) {
        console.error('백엔드 추천 API 호출 실패:', error);
        Alert.alert("오류", "추천 목록을 불러오는 데 실패했습니다.");
        return [];
    }
  };


  // --- 데이터 로딩 로직 (useEffect) ---
  
  // 컴포넌트 첫 로딩 시 '전체 목록'과 '추천 목록'을 모두 준비
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      
      const allPlants = await fetchPlantsFromNongsaroAPI({ lightVal: '', grwhstleVal: '', waterVal: '', tempVal: '' });
      setMasterPlantList(allPlants);
      setAllResults(allPlants);

      const surveyData = route.params?.surveyData;
      if (surveyData) {
        console.log("✅ SearchScreen에 최종 도착한 데이터:", surveyData);
        // ✅ 4. surveyData가 있으면, 백엔드 API를 호출하여 추천 목록을 가져옵니다.
        const recommended = await fetchRecommendationsFromBackend(surveyData);
        setRecommendedPlants(recommended);
      }
      
      setLoading(false);
    };

    loadInitialData();
  }, [route.params?.surveyData]);

  // 사용자가 직접 필터를 적용했을 때 API를 다시 호출
  useEffect(() => {
    if (isInitialFilterEffect.current) {
      isInitialFilterEffect.current = false;
      return;
    }
    
    const applyManualFilters = async () => {
      setLoading(true);
      const filteredPlants = await fetchPlantsFromNongsaroAPI({
        lightVal: light,
        grwhstleVal: grwhstle,
        waterVal: waterSupply,
        tempVal: winterLowTemp,
      });
      setMasterPlantList(filteredPlants);
      setActiveTab('all');
      setAllResults(filteredPlants);
      setLoading(false);
    };

    applyManualFilters();
  }, [light, grwhstle, waterSupply, winterLowTemp]);

  // '탭 전환'이나 '검색어 입력' 시 화면에 보여줄 목록을 결정
  useEffect(() => {
    const searchQuery = sText.trim();
    const sourceList = activeTab === 'all' ? masterPlantList : recommendedPlants;

    if (searchQuery.length >= 2) {
      const filteredData = sourceList.filter(item => {
        const plantName = item.cntntsSj || '';
        if (plantName.includes(searchQuery)) return true;
        if (isInitialConsonantOnly(searchQuery)) {
            return getInitialConsonants(plantName).includes(searchQuery);
        }
        return disassembleHangul(plantName).includes(disassembleHangul(searchQuery));
      });
      setAllResults(filteredData);
    } else {
      setAllResults(sourceList);
    }
  }, [sText, activeTab, masterPlantList, recommendedPlants]);

  
  // --- 한글 처리 및 기타 함수들 (기존과 동일) ---
  const getInitialConsonants = (str) => {
    const initials = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    let result = '';
    for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i);
        if (code >= 0xAC00 && code <= 0xD7A3) {
            const index = Math.floor((code - 0xAC00) / (21 * 28));
            result += initials[index];
        } else if (initials.includes(str[i])) {
            result += str[i];
        }
    }
    return result;
  };
  const isInitialConsonantOnly = (str) => {
      const initials = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
      return str.split('').every(char => initials.includes(char));
  };
  const disassembleHangul = (str) => {
    let result = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        const offset = code - 0xAC00;
        const initial = Math.floor(offset / (21 * 28));
        const medial = Math.floor((offset % (21 * 28)) / 28);
        const final = offset % 28;
        result += String.fromCharCode(0x1100 + initial) + String.fromCharCode(0x1161 + medial);
        if (final !== 0) result += String.fromCharCode(0x11A7 + final);
      } else {
        result += str.charAt(i);
      }
    }
    return result;
  };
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

  // --- 렌더링 (JSX) ---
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
            placeholder="식물명을 입력하세요 (최소 두 글자)"
            placeholderTextColor="#808080"
            value={sText}
            onChangeText={setSText}
          />
          <TouchableOpacity style={styles.conditionButton} onPress={() => setShowFilters(true)}>
            <Image source={require('../../../assets/filter_button.png')} style={styles.conditionButtonImage} />
          </TouchableOpacity>
        </View>
        <RecommendTab
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setSText={setSText}
          styles={styles}
        />
        <Modal visible={showFilters} animationType="slide" transparent={true} onRequestClose={() => setShowFilters(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>조건 검색</Text>
              <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>광도 요구</Text><TouchableOpacity onPress={() => lightActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(light, lightOptions)}</Text></TouchableOpacity></View></View>
              <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>생육 형태</Text><TouchableOpacity onPress={() => grwhstleActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(grwhstle, grwhstleOptions)}</Text></TouchableOpacity></View></View>
              <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>겨울 최저온도</Text><TouchableOpacity onPress={() => winterLowTempActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(winterLowTemp, winterLowTempOptions)}</Text></TouchableOpacity></View></View>
              <View style={styles.filterBox}><View style={styles.filterRow}><Text style={styles.filterLabel}>물주기</Text><TouchableOpacity onPress={() => waterSupplyActionSheetRef.current.show()}><Text style={styles.filterValue}>{getSelectedLabel(waterSupply, waterSupplyOptions)}</Text></TouchableOpacity></View></View>
              <TouchableOpacity style={styles.modalCloseButton} onPress={applyFilters}><Text style={styles.modalCloseButtonText}>적용하기</Text></TouchableOpacity>
            </View>
          </View>
        </Modal>
        <ActionSheet ref={lightActionSheetRef} title={"광도 요구"} options={lightOptions.map(o => o.label)} cancelButtonIndex={4} onPress={(i) => handleActionSheet(i, 'light')} />
        <ActionSheet ref={grwhstleActionSheetRef} title={"생육 형태"} options={grwhstleOptions.map(o => o.label)} cancelButtonIndex={7} onPress={(i) => handleActionSheet(i, 'grwhstle')} />
        <ActionSheet ref={winterLowTempActionSheetRef} title={"겨울 최저온도"} options={winterLowTempOptions.map(o => o.label)} cancelButtonIndex={6} onPress={(i) => handleActionSheet(i, 'winterLowTemp')} />
        <ActionSheet ref={waterSupplyActionSheetRef} title={"물주기"} options={waterSupplyOptions.map(o => o.label)} cancelButtonIndex={5} onPress={(i) => handleActionSheet(i, 'waterSupply')} />
        <View style={styles.resultsBox}>
          {loading ? (
            <ActivityIndicator size="large" color="#478C21" style={{ marginTop: 50 }}/>
          ) : (
            <FlatList
              data={allResults}
              keyExtractor={(item, index) => `${item.cntntsNo}-${index}`}
              keyboardShouldPersistTaps="handled"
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
              nestedScrollEnabled={true}
            />
          )}
        </View>
      </View>
    </View >
  );
};

export default SearchScreen;