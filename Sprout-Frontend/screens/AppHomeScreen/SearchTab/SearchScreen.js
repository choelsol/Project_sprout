import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, FlatList, Image, StyleSheet,
  ActivityIndicator, TouchableOpacity, Alert, LayoutAnimation, UIManager, Platform, Modal, KeyboardAvoidingView, ScrollView
} from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import ActionSheet from 'react-native-actionsheet';
import debounce from 'lodash.debounce';
import axios from 'axios';
import xml2js from 'xml2js';

// 안드로이드에서 LayoutAnimation 활성화 (필요 시)
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}


const API_NUM_OF_ROWS = 10;
const maxAPIPages = 22;  // API에서 최대 페이지 번호

const SearchScreen = ({ navigation }) => {
  const [sText, setSText] = useState('');
  const [light, setLight] = useState('');
  const [grwhstle, setGrwhstle] = useState('');
  const [winterLowTemp, setWinterLowTemp] = useState('');
  const [waterSupply, setWaterSupply] = useState('');
  const [allResults, setAllResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // ActionSheet의 ref
  const lightActionSheetRef = useRef();
  const grwhstleActionSheetRef = useRef();
  const winterLowTempActionSheetRef = useRef();
  const waterSupplyActionSheetRef = useRef();

  // ActionSheet 항목 (label과 value 추가)
  const lightOptions = [
    { label: "선택하세요", value: "" },
    { label: "낮은 광도", value: "055001" },
    { label: "중간 광도", value: "055002" },
    { label: "높은 광도", value: "055003" },
    { label: "취소", value: "cancel" }
  ];

  const grwhstleOptions = [
    { label: "선택하세요", value: "" },
    { label: "직립형", value: "054001" },
    { label: "관목형", value: "054002" },
    { label: "덩굴형", value: "054003" },
    { label: "풀모양", value: "054004" },
    { label: "로제트형", value: "054005" },
    { label: "다육형", value: "054006" },
    { label: "취소", value: "cancel" }
  ];

  const winterLowTempOptions = [
    { label: "선택하세요", value: "" },
    { label: "0도 이하", value: "057001" },
    { label: "5도", value: "057002" },
    { label: "7도", value: "057003" },
    { label: "10도", value: "057004" },
    { label: "13도 이상", value: "057005" },
    { label: "취소", value: "cancel" }
  ];

  const waterSupplyOptions = [
    { label: "선택하세요", value: "" },
    { label: "항상 축축하게", value: "053001" },
    { label: "물에 잠기지 않게", value: "053002" },
    { label: "토양 표면이 말랐을 때 관수함", value: "053003" },
    { label: "흙이 완전히 말랐을 때 관수함", value: "053004" },
    { label: "취소", value: "cancel" }
  ];

  // ActionSheet 선택 핸들러
  const handleActionSheet = (index, type) => {
    // 취소 버튼 인덱스를 제외한 선택만 처리
    if (index === lightOptions.length - 1 || index === grwhstleOptions.length - 1 || index === winterLowTempOptions.length - 1 || index === waterSupplyOptions.length - 1) return;

    const value = type === 'light' ? lightOptions[index].value :
      type === 'grwhstle' ? grwhstleOptions[index].value :
        type === 'winterLowTemp' ? winterLowTempOptions[index].value :
          waterSupplyOptions[index].value;

    if (type === 'light') setLight(value);
    if (type === 'grwhstle') setGrwhstle(value);
    if (type === 'winterLowTemp') setWinterLowTemp(value);
    if (type === 'waterSupply') setWaterSupply(value);
  };

  // 선택된 값이 label로 보여지도록 처리
  const getSelectedLabel = (value, options) => {

    const selectedOption = options.find(option => option.value === value);
    return selectedOption ? selectedOption.label : "선택하세요";
  };

  // 한글 음절을 초성, 중성, (종성)으로 분해하는 함수
  const disassembleHangul = (str) => {
    let result = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        const offset = code - 0xAC00;
        const initial = Math.floor(offset / (21 * 28));
        const medial = Math.floor((offset % (21 * 28)) / 28);
        const final = offset % 28;
        result += String.fromCharCode(0x1100 + initial);
        result += String.fromCharCode(0x1161 + medial);
        if (final !== 0) {
          result += String.fromCharCode(0x11A7 + final);
        }
      } else {
        result += str.charAt(i);
      }
    }
    return result;
  };
  // 검색 요청 함수
  const debouncedFetchPlants = useRef(
    debounce((reset) => {
      fetchPlants(reset);
    }, 300)
  ).current;

  // API에서 한 페이지씩 데이터를 불러오는 함수
  const fetchPlants = async (reset = false) => {
    if (reset && sText.trim() !== '' && sText.trim().length < 2) {
      Alert.alert("알림", "최소 두 글자를 입력해주세요");
      return;
    }

    if (reset) {
      setShowFilters(false);
      setAllResults([]);
      setPage(1);
      setHasMore(true);
    }

    if (!hasMore) return;

    setLoading(true);
    const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ';
    const baseUrl = 'http://api.nongsaro.go.kr/service/garden/gardenList';
    const url = `${baseUrl}?sType=all&sText=${sText}&lightChkVal=${light}&grwhstleChkVal=${grwhstle}&winterLwetChkVal=${winterLowTemp}&waterCycleSel=${waterSupply}&apiKey=${apiKey}&pageNo=${page}&numOfRows=${API_NUM_OF_ROWS}`;

    try {
      const response = await axios.get(url);
      const parser = new xml2js.Parser({ explicitArray: false });
      const parsed = await parser.parseStringPromise(response.data);
      let items = parsed?.response?.body?.items?.item || [];
      if (!Array.isArray(items)) {
        items = [items];
      }

      const filteredItems = items.filter((item) => {
        const plantName = item.cntntsSj || '';
        const searchQuery = sText.trim();
        if (searchQuery === '') return true;
        if (plantName.includes(searchQuery)) return true;
        const plantDisassembled = disassembleHangul(plantName);
        const searchDisassembled = disassembleHangul(searchQuery);
        return plantDisassembled.includes(searchDisassembled);
      });

      setAllResults(prev => [...prev, ...filteredItems]);

      if (filteredItems.length < API_NUM_OF_ROWS || page >= maxAPIPages) {
        setHasMore(false);
      } else {
        setPage(prev => prev + 1);
      }
    } catch (error) {
      console.error('API 호출 실패:', error);
    }
    setLoading(false);
  };

  // 조건 검색 버튼 클릭 시 Modal 열기
  const handleFilterButtonPress = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowFilters(true);
    setLight('');
    setGrwhstle('');
    setWinterLowTemp('');
    setWaterSupply('');
  };

  // 필터 적용하기
  const applyFilters = () => {
    fetchPlants(false); // 필터 적용 
    setShowFilters(false); // Modal 닫기
  };

  const getImageUrl = (url) => {
    if (!url) return 'https://via.placeholder.com/100';
    const imageUrls = url.split('|');
    return imageUrls[0].startsWith('http') ? imageUrls[0] : `http://nongsaro.go.kr${imageUrls[0]}`;
  };

  const handleItemClick = (item) => {
    navigation.navigate('DetailScreen', { item });
  };

  const handleAddToDiary = (item) => {
    navigation.navigate('Diary', { plant: item });
  };
  

  // 7글자 이상일 경우 스타일을 변경하는 함수
  const getItemTitleStyle = (title) => {
    return title.cntntsSj > 5 ? [styles.itemTitle, { paddingLeft: 2 }] : styles.itemTitle;
  };

  useEffect(() => {
    fetchPlants(true);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.contentBox}>
        <Text style={styles.title}> 식물 검색</Text>
        <Text style={styles.sub1}>  조건에 맞는 식물을 찾아보세요</Text>

        {/* 검색 입력창과 검색, 조건 버튼 */}
        <View style={styles.searchRow}>
          <TextInput
            style={[styles.input, { paddingLeft: 20 }]}
            placeholder="식물명을 입력하세요 (최소 두 글자) "
            placeholderTextColor="#478C21"
            value={sText}
            onChangeText={(text) => {
              setSText(text);
              debouncedFetchPlants(true);
            }}
          />
          <TouchableOpacity style={styles.searchButton} onPress={() => fetchPlants(true)}>
            <Text style={styles.searchButtonText}>검색</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.conditionButton} onPress={handleFilterButtonPress}>
            <Text style={styles.conditionButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <Modal visible={showFilters} animationType="slide" transparent={true} onRequestClose={() => setShowFilters(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>조건 검색</Text>

              <View style={styles.filterBox}>
                <View style={styles.filterRow}>
                  <Text style={styles.filterLabel}>광도 요구</Text>
                  <TouchableOpacity onPress={() => lightActionSheetRef.current.show()}>
                    <Text style={styles.filterValue}>{getSelectedLabel(light, lightOptions)}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.filterBox}>
                <View style={styles.filterRow}>
                  <Text style={styles.filterLabel}>생육 형태</Text>
                  <TouchableOpacity onPress={() => grwhstleActionSheetRef.current.show()}>
                    <Text style={styles.filterValue}>{getSelectedLabel(grwhstle, grwhstleOptions)}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.filterBox}>
                <View style={styles.filterRow}>
                  <Text style={styles.filterLabel}>겨울 최저온도</Text>
                  <TouchableOpacity onPress={() => winterLowTempActionSheetRef.current.show()}>
                    <Text style={styles.filterValue}>{getSelectedLabel(winterLowTemp, winterLowTempOptions)}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.filterBox}>
                <View style={styles.filterRow}>
                  <Text style={styles.filterLabel}>물주기</Text>
                  <TouchableOpacity onPress={() => waterSupplyActionSheetRef.current.show()}>
                    <Text style={styles.filterValue}>{getSelectedLabel(waterSupply, waterSupplyOptions)}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity style={styles.modalCloseButton} onPress={applyFilters}>
                <Text style={styles.modalCloseButtonText}>적용하기</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>


        {/* ActionSheet: 광도 요구 */}
        <ActionSheet
          ref={lightActionSheetRef}
          title={"광도 요구"}
          options={lightOptions.map(option => option.label)}
          cancelButtonIndex={lightOptions.length - 1}
          onPress={(index) => handleActionSheet(index, 'light')}
        />

        {/* ActionSheet: 생육 형태 */}
        <ActionSheet
          ref={grwhstleActionSheetRef}
          title={"생육 형태"}
          options={grwhstleOptions.map(option => option.label)}
          cancelButtonIndex={grwhstleOptions.length - 1}
          onPress={(index) => handleActionSheet(index, 'grwhstle')}
        />

        {/* ActionSheet: 겨울 최저온도 */}
        <ActionSheet
          ref={winterLowTempActionSheetRef}
          title={"겨울 최저온도"}
          options={winterLowTempOptions.map(option => option.label)}
          cancelButtonIndex={winterLowTempOptions.length - 1}
          onPress={(index) => handleActionSheet(index, 'winterLowTemp')}
        />

        {/* ActionSheet: 물주기 */}
        <ActionSheet
          ref={waterSupplyActionSheetRef}
          title={"물주기"}
          options={waterSupplyOptions.map(option => option.label)}
          cancelButtonIndex={waterSupplyOptions.length - 1}
          onPress={(index) => handleActionSheet(index, 'waterSupply')}
        />

        <View style={styles.resultsBox}>
          <FlatList
            data={allResults}
            keyExtractor={(item, index) => item.cntntsNo ? item.cntntsNo.toString() : index.toString()}

            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <View style={styles.itemContainer}>
                <TouchableOpacity onPress={() => handleItemClick(item)} style={styles.item}>
                  <Image source={{ uri: getImageUrl(item.rtnFileUrl) }} style={styles.itemImage} />
                  <Text style={getItemTitleStyle(item.cntntsSj)}>{item.cntntsSj}</Text>

                  <TouchableOpacity onPress={() => handleAddToDiary(item)} style={styles.addButton}>
                      <Text style={styles.addButtonText}>추가</Text>
                  </TouchableOpacity>

                </TouchableOpacity>
              </View>
            )}
            
        onEndReached={() => {
          if (!loading && hasMore) {
            fetchPlants();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loading ? <ActivityIndicator size="large" color="#0000ff" /> : null}
        ListEmptyComponent={
          <Image
            source={require('../../../assets/Nonresult.png')}
            style={styles.noResultsImage}
          />
        }
        nestedScrollEnabled={true}
          />
      </View>
    </View>
    </View >
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#77CB4A' },
  contentBox: {
    flex: 1,
    justifyContent: 'center',
    marginTop: hp('10%'),
    marginBottom: hp('2%'),
    bottom: hp('5%'),
    marginHorizontal: wp('2%'),
    borderRadius: wp('12%'),
    backgroundColor: '#4C9923',
    padding: wp('2%'),
    maxHeight: hp('77%'),
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  noResultsImage: {
    top: hp('10%'),
    width: wp('62%'),
    height: wp('46%'),
    alignSelf: 'center',
    marginTop: 20,
  },
  resultsBox: {
    flex: 2,
    justifyContent: 'center',
    backgroundColor: '#235C1F',
    borderRadius: wp('12%'),
    padding: wp('3%'),
    marginTop: hp('1%'),
    marginBottom: hp('0%'),
    maxHeight: hp('100%'),
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  title: { color: '#FBFEFA', fontSize: 24, fontWeight: 'bold', marginBottom: 3, marginTop: 2, marginLeft: 15, textAlign: 'left' },
  sub1: { color: '#D4E8C9', fontSize: 16, fontWeight: '700', marginLeft: 5, marginBottom: 15 },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  input: {
    height: 40,
    backgroundColor: '#E9F7E2',
    borderRadius: 60,
    paddingLeft: 8,
    flex: 1,
    marginRight: 5
  },
  searchButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#0F401A',
    borderRadius: 60,
    marginRight: 5
  },
  searchButtonText: { color: '#fff', fontSize: 14 },
  conditionButton: {
    paddingVertical: -1,
    paddingHorizontal: 10,
    backgroundColor: '#77CB4A',
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center'
  },
  addButton: {
    backgroundColor: '#77CB4A',
    borderRadius: 60,
    padding: 5,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  addButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold'
  },
  
  conditionButtonText: { textAlign: 'center', color: '#fff', fontSize: 25, fontWeight: 'bold' },
  itemContainer: {
    flexDirection: 'row',  // 수평 배치
    alignItems: 'center',  // 수직 중앙 정렬
    justifyContent: 'space-between',  // 요소 사이 간격을 분배
  },
  item: { marginBottom: 15, backgroundColor: '#164E1E', padding: 5, borderRadius: 60, flexDirection: 'row', alignItems: 'center' },
  itemImage: {
    width: 100, height: 100, marginRight: 30, borderRadius: 60, shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5
  },
  itemTitle: { color: '#F1F5F2', fontSize: 16, fontWeight: 'bold', flex: 1 },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    width: wp('80%'),
    borderRadius: 10,
    maxHeight: hp('50%')
  },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  modalCloseButton: { marginTop: 20, alignItems: 'center', backgroundColor: '#77CB4A', borderRadius: 5, padding: 10 },
  modalCloseButtonText: { color: '#ffff', fontSize: 16 },

  filterBox: {
    borderRadius: 60,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginVertical: 5,
    backgroundColor: '#E7E7E7'
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 7,
  },
  filterLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  filterValue: {
    flex: 1,
    fontSize: 16,
    color: '#555',
    textAlign: 'right',
  },
});

export default SearchScreen;