import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, FlatList, Image,
  ActivityIndicator, TouchableOpacity, Alert, LayoutAnimation, UIManager, Platform, Modal
} from 'react-native';
import ActionSheet from 'react-native-actionsheet';
import axios from 'axios';
import xml2js from 'xml2js';
import styles from '../../../styles/SearchScreenStyles';

// 안드로이드에서 LayoutAnimation 활성화
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SearchScreen = ({ navigation }) => {
  // 필터 및 검색어 상태
  const [sText, setSText] = useState('');
  const [light, setLight] = useState('');
  const [grwhstle, setGrwhstle] = useState('');
  const [winterLowTemp, setWinterLowTemp] = useState('');
  const [waterSupply, setWaterSupply] = useState('');
  
  // 데이터 상태
  const [loading, setLoading] = useState(true);
  const [masterPlantList, setMasterPlantList] = useState([]); // API에서 가져온 원본 데이터
  const [allResults, setAllResults] = useState([]); // 사용자에게 보여줄 필터링된 데이터
  
  const [showFilters, setShowFilters] = useState(false);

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

  // ✅ 1. API 통신: 조건 검색 필터(light, grwhstle 등)가 변경될 때마다 실행
  useEffect(() => {
    fetchPlantsFromAPI();
  }, [light, grwhstle, winterLowTemp, waterSupply]);

  // ✅ 2. 클라이언트 필터링: 검색어(sText) 또는 원본 리스트가 바뀔 때마다 실행
  useEffect(() => {
    const searchQuery = sText.trim();

    if (searchQuery === '' || searchQuery.length < 2) {
      setAllResults(masterPlantList); // 검색어가 없으면 원본 리스트 전체를 보여줌
      return;
    }

    const filteredData = masterPlantList.filter(item => {
      const plantName = item.cntntsSj || '';
      
      // 정확한 이름 일치
      if (plantName === searchQuery) return true;

      // 초성 검색
      if (isInitialConsonantOnly(searchQuery)) {
        return getInitialConsonants(plantName).includes(searchQuery);
      }
      
      // 부분 일치 및 자소 분해 검색
      if (plantName.includes(searchQuery)) return true;
      return disassembleHangul(plantName).includes(disassembleHangul(searchQuery));
    });

    setAllResults(filteredData);
  }, [sText, masterPlantList]);

  // API에서 데이터를 가져오는 함수
  const fetchPlantsFromAPI = async () => {
    setLoading(true);
    const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
    const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
    // sText는 API 요청에 포함하지 않고, numOfRows를 300으로 설정하여 모든 데이터 요청
    const url = `${baseUrl}?sType=all&sText=&lightChkVal=${light}&grwhstleChkVal=${grwhstle}&winterLwetChkVal=${winterLowTemp}&waterCycleSel=${waterSupply}&apiKey=${apiKey}&pageNo=1&numOfRows=300`;

    try {
      const response = await axios.get(url);
      const parser = new xml2js.Parser({ explicitArray: false });
      const parsed = await parser.parseStringPromise(response.data);
      let items = parsed?.response?.body?.items?.item || [];
      if (!Array.isArray(items)) {
        items = items ? [items] : [];
      }
      setMasterPlantList(items); // 원본 데이터 업데이트
    } catch (error) {
      console.error('API 호출 실패:', error);
      Alert.alert("오류", "데이터를 불러오는 데 실패했습니다.");
      setMasterPlantList([]); // 실패 시 초기화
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

  // 모달 필터 적용 함수
  const applyFilters = () => {
    setShowFilters(false);
    // 상태 변경은 useEffect에서 감지하여 API 호출을 트리거
  };

  // 이하 UI 및 핸들러 함수들 (기존과 거의 동일)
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
        <Text style={styles.title}> 식물 검색</Text>
        <Text style={styles.sub1}> 	조건에 맞는 식물을 찾아보세요</Text>

        <View style={styles.searchRow}>
          <TextInput
            style={[styles.input, { paddingLeft: 20 }]}
            placeholder="식물명을 입력하세요 (최소 두 글자)"
            placeholderTextColor="#FBFBEA"
            value={sText}
            onChangeText={setSText} // debounce 제거, 즉각적인 클라이언트 필터링
          />
          
          <TouchableOpacity style={styles.conditionButton} onPress={() => setShowFilters(true)}>
            <Text style={styles.conditionButtonText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.searchButton} onPress={() => { /* 버튼 기능은 현재 불필요 */ }}>
            <Text style={styles.searchButtonText}>검색</Text>
          </TouchableOpacity>
        </View>

        <Modal visible={showFilters} animationType="slide" transparent={true} onRequestClose={() => setShowFilters(false)}>
          {/* 모달 JSX (기존과 동일) */}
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

        {/* ActionSheet JSX (기존과 동일) */}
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
              // 페이지네이션 관련 props 제거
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