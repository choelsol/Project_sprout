// // export default SearchScreen;
// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View, Text, TextInput, FlatList, Image,
//   ActivityIndicator, TouchableOpacity, Alert, LayoutAnimation, UIManager, Platform, Modal
// } from 'react-native';
// import ActionSheet from 'react-native-actionsheet';
// import axios from 'axios';
// import xml2js from 'xml2js';
// import styles from '../../../styles/SearchScreenStyles';

// // ✅ 1. RecommendTab 컴포넌트 불러오기
// import RecommendTab from '../SearchTab/RecommendTab';

// // 안드로이드에서 LayoutAnimation 활성화
// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// // 임시 추천 데이터
// const mockRecommendations = [
//   { cntntsNo: 'mock1', cntntsSj: '추천 식물 1 (산세베리아)', rtnFileUrl: 'http://www.nongsaro.go.kr/cms_contents/301/13332_MF_ATTACH_01.jpg' },
//   { cntntsNo: 'mock2', cntntsSj: '추천 식물 2 (스투키)', rtnFileUrl: 'http://www.nongsaro.go.kr/cms_contents/301/13333_MF_ATTACH_01.jpg' },
// ];


// const SearchScreen = ({ navigation }) => {
//   // 필터 및 검색어 상태
//   const [sText, setSText] = useState('');
//   const [light, setLight] = useState('');
//   const [grwhstle, setGrwhstle] = useState('');
//   const [winterLowTemp, setWinterLowTemp] = useState('');
//   const [waterSupply, setWaterSupply] = useState('');
  
//   // 데이터 상태
//   const [loading, setLoading] = useState(true);
//   const [masterPlantList, setMasterPlantList] = useState([]); // API에서 가져온 원본 데이터
//   const [allResults, setAllResults] = useState([]); // 사용자에게 보여줄 필터링된 데이터
  
//   const [showFilters, setShowFilters] = useState(false);
//   const [activeTab, setActiveTab] = useState('all');

//   // ActionSheet Ref
//   const lightActionSheetRef = useRef();
//   const grwhstleActionSheetRef = useRef();
//   const winterLowTempActionSheetRef = useRef();
//   const waterSupplyActionSheetRef = useRef();

//   // ActionSheet 옵션
//   const lightOptions = [ { label: "선택하세요", value: "" }, { label: "낮은 광도", value: "055001" }, { label: "중간 광도", value: "055002" }, { label: "높은 광도", value: "055003" }, { label: "취소", value: "cancel" }];
//   const grwhstleOptions = [ { label: "선택하세요", value: "" }, { label: "직립형", value: "054001" }, { label: "관목형", value: "054002" }, { label: "덩굴형", value: "054003" }, { label: "풀모양", value: "054004" }, { label: "로제트형", value: "054005" }, { label: "다육형", value: "054006" }, { label: "취소", value: "cancel" }];
//   const winterLowTempOptions = [ { label: "선택하세요", value: "" }, { label: "0도 이하", value: "057001" }, { label: "5도", value: "057002" }, { label: "7도", value: "057003" }, { label: "10도", value: "057004" }, { label: "13도 이상", value: "057005" }, { label: "취소", value: "cancel" }];
//   const waterSupplyOptions = [ { label: "선택하세요", value: "" }, { label: "항상 축축하게", value: "053001" }, { label: "물에 잠기지 않게", value: "053002" }, { label: "토양 표면이 말랐을 때 관수함", value: "053003" }, { label: "흙이 완전히 말랐을 때 관수함", value: "053004" }, { label: "취소", value: "cancel" }];

//   // API 통신
//   useEffect(() => {
//     fetchPlantsFromAPI();
//   }, [light, grwhstle, winterLowTemp, waterSupply]);

//   // 클라이언트 필터링 로직
//   useEffect(() => {
//     const searchQuery = sText.trim();
//     if (searchQuery.length > 0) {
//       setActiveTab('all');
//     }
//     if (searchQuery === '' || searchQuery.length < 2) {
//       if (activeTab === 'all') {
//         setAllResults(masterPlantList);
//       } else {
//         setAllResults(mockRecommendations);
//       }
//       return;
//     }
//     const filteredData = masterPlantList.filter(item => {
//       const plantName = item.cntntsSj || '';
//       if (plantName === searchQuery) return true;
//       if (isInitialConsonantOnly(searchQuery)) {
//         return getInitialConsonants(plantName).includes(searchQuery);
//       }
//       if (plantName.includes(searchQuery)) return true;
//       return disassembleHangul(plantName).includes(disassembleHangul(searchQuery));
//     });
//     setAllResults(filteredData);
//   }, [sText, masterPlantList, activeTab]);

//   // API에서 데이터를 가져오는 함수
//   const fetchPlantsFromAPI = async () => {
//     setLoading(true);
//     const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
//     const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
//     const url = `${baseUrl}?sType=all&sText=&lightChkVal=${light}&grwhstleChkVal=${grwhstle}&winterLwetChkVal=${winterLowTemp}&waterCycleSel=${waterSupply}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;
//     try {
//       const response = await axios.get(url);
//       const parser = new xml2js.Parser({ explicitArray: false });
//       const parsed = await parser.parseStringPromise(response.data);
//       let items = parsed?.response?.body?.items?.item || [];
//       if (!Array.isArray(items)) {
//         items = items ? [items] : [];
//       }
//       setMasterPlantList(items);
//       setAllResults(items);
//     } catch (error) {
//       console.error('API 호출 실패:', error);
//       Alert.alert("오류", "데이터를 불러오는 데 실패했습니다.");
//       setMasterPlantList([]);
//     }
//     setLoading(false);
//   };

//   // 한글 처리 헬퍼 함수들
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
  
//   // 기타 함수들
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
//     return imageUrls[0].startsWith('http') ? imageUrls[0] : `http://nongsaro.go.kr${imageUrls[0]}`;
//   };
//   const handleItemClick = (item) => navigation.navigate('DetailScreen', { item });
//   const getItemTitleStyle = (title) => title && title.length > 5 ? [styles.itemTitle, { paddingLeft: 2 }] : styles.itemTitle;

//   return (
//     <View style={styles.container}>
//       <View style={styles.contentBox}>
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
//             <Image
//                 source={require('../../../assets/filter_button.png')} // ✅ 사용할 이미지 경로로 수정하세요.
//                 style={styles.conditionButtonImage} // ✅ 이미지에 적용할 새 스타일
//             />
//           </TouchableOpacity>
//           {/* <TouchableOpacity style={styles.searchButton} onPress={() => fetchPlantsFromAPI()}>
//             <Text style={styles.searchButtonText}>검색</Text>
//           </TouchableOpacity> */}
//         </View>

//         {/* ✅ 2. 분리된 RecommendTab 컴포넌트 사용 */}
//         <RecommendTab
//           activeTab={activeTab}
//           setActiveTab={setActiveTab}
//           setAllResults={setAllResults}
//           masterPlantList={masterPlantList}
//           mockRecommendations={mockRecommendations}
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
  ActivityIndicator, TouchableOpacity, Alert, LayoutAnimation, UIManager, Platform, Modal
} from 'react-native';
import ActionSheet from 'react-native-actionsheet';
import axios from 'axios';
import xml2js from 'xml2js';
import styles from '../../../styles/SearchScreenStyles';
import RecommendTab from '../SearchTab/RecommendTab';


// 안드로이드에서 LayoutAnimation 활성화
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// 임시 추천 데이터
const mockRecommendations = [
  { cntntsNo: 'mock1', cntntsSj: '추천 식물 1 (산세베리아)', rtnFileUrl: 'http://www.nongsaro.go.kr/cms_contents/301/13332_MF_ATTACH_01.jpg' },
  { cntntsNo: 'mock2', cntntsSj: '추천 식물 2 (스투키)', rtnFileUrl: 'http://www.nongsaro.go.kr/cms_contents/301/13333_MF_ATTACH_01.jpg' },
];


const SearchScreen = ({ navigation }) => {
  // 필터 및 검색어 상태
  const [sText, setSText] = useState('');
  const [light, setLight] = useState('');
  const [grwhstle, setGrwhstle] = useState('');
  const [winterLowTemp, setWinterLowTemp] = useState('');
  const [waterSupply, setWaterSupply] = useState('');
  
  // 데이터 상태
  const [loading, setLoading] = useState(true);
  const [masterPlantList, setMasterPlantList] = useState([]);
  const [allResults, setAllResults] = useState([]);
  
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // ActionSheet Ref
  const lightActionSheetRef = useRef();
  const grwhstleActionSheetRef = useRef();
  const winterLowTempActionSheetRef = useRef();
  const waterSupplyActionSheetRef = useRef();

  // ActionSheet 옵션
  const lightOptions = [ { label: "선택하세요", value: "" }, { label: "낮은 광도", value: "055001" }, { label: "중간 광도", value: "055002" }, { label: "높은 광도", value: "055003" }, { label: "취소", value: "cancel" }];
  const grwhstleOptions = [ { label: "선택하세요", value: "" }, { label: "직립형", value: "054001" }, { label: "관목형", value: "054002" }, { label: "덩굴형", value: "054003" }, { label: "풀모양", value: "054004" }, { label: "로제트형", value: "054005" }, { label: "다육형", value: "054006" }, { label: "취소", value: "cancel" }];
  const winterLowTempOptions = [ { label: "선택하세요", value: "" }, { label: "0도 이하", value: "057001" }, { label: "5도", value: "057002" }, { label: "7도", value: "057003" }, { label: "10도", value: "057004" }, { label: "13도 이상", value: "057005" }, { label: "취소", value: "cancel" }];
  const waterSupplyOptions = [ { label: "선택하세요", value: "" }, { label: "항상 축축하게", value: "053001" }, { label: "물에 잠기지 않게", value: "053002" }, { label: "토양 표면이 말랐을 때 관수함", value: "053003" }, { label: "흙이 완전히 말랐을 때 관수함", value: "053004" }, { label: "취소", value: "cancel" }];

  // API 통신
  useEffect(() => {
    fetchPlantsFromAPI();
  }, [light, grwhstle, winterLowTemp, waterSupply]);

  // 클라이언트 필터링 로직
  useEffect(() => {
    const searchQuery = sText.trim();
    if (searchQuery.length > 0) {
      setActiveTab('all');
    }
    if (searchQuery === '' || searchQuery.length < 2) {
      if (activeTab === 'all') {
        setAllResults(masterPlantList);
      } else {
        setAllResults(mockRecommendations);
      }
      return;
    }
    const filteredData = masterPlantList.filter(item => {
      const plantName = item.cntntsSj || '';
      if (plantName === searchQuery) return true;
      if (isInitialConsonantOnly(searchQuery)) {
        return getInitialConsonants(plantName).includes(searchQuery);
      }
      if (plantName.includes(searchQuery)) return true;
      return disassembleHangul(plantName).includes(disassembleHangul(searchQuery));
    });
    setAllResults(filteredData);
  }, [sText, masterPlantList, activeTab]);

  // API에서 데이터를 가져오는 함수
  const fetchPlantsFromAPI = async () => {
    setLoading(true);
    const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
    const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
    const url = `${baseUrl}?sType=all&sText=&lightChkVal=${light}&grwhstleChkVal=${grwhstle}&winterLwetChkVal=${winterLowTemp}&waterCycleSel=${waterSupply}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;
    try {
      const response = await axios.get(url);
      const parser = new xml2js.Parser({ explicitArray: false });
      const parsed = await parser.parseStringPromise(response.data);
      let items = parsed?.response?.body?.items?.item || [];
      if (!Array.isArray(items)) {
        items = items ? [items] : [];
      }
      setMasterPlantList(items);
      setAllResults(items);
    } catch (error) {
      console.error('API 호출 실패:', error);
      Alert.alert("오류", "데이터를 불러오는 데 실패했습니다.");
      setMasterPlantList([]);
    }
    setLoading(false);
  };

  // 한글 처리 헬퍼 함수들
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
  
  // 기타 함수들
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
    return imageUrls[0].startsWith('http') ? imageUrls[0] : `http://nongsaro.go.kr${imageUrls[0]}`;
  };
  const handleItemClick = (item) => navigation.navigate('DetailScreen', { item });
  const getItemTitleStyle = (title) => title && title.length > 5 ? [styles.itemTitle, { paddingLeft: 2 }] : styles.itemTitle;

  return (
    <View style={styles.container}>
      <View style={styles.contentBox}>
        
        {/* ✅ 2. AI 카메라로 이동하는 버튼 추가 */}
        <TouchableOpacity
          style={styles.aiCamButton}
          onPress={() => navigation.navigate('AI_Cam')}
        >
           <Image
          source={require('../../../assets/AI.png')} // ✅ 사용할 이미지 경로로 수정
          style={styles.aiCamButtonIcon}
            />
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
            <Image
                source={require('../../../assets/filter_button.png')}
                style={styles.conditionButtonImage}
            />
          </TouchableOpacity>
        </View>

        <RecommendTab
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setAllResults={setAllResults}
          masterPlantList={masterPlantList}
          mockRecommendations={mockRecommendations}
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