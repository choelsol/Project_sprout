import { StyleSheet } from 'react-native';


// 스타일 동일 + 추가 스타일 유지
const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#FEF9E4'
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 21, backgroundColor: '#405623', borderRadius: 60, margin: 77,
    marginBottom: 20, width: '90%', alignSelf: 'center',
    // ✅ rgba를 사용해 배경색에 80%의 불투명도(20% 투명)를 적용합니다.
    backgroundColor: 'rgba(90, 116, 68, 0.8)',
    
    paddingHorizontal: 20,
    paddingVertical: 25,
    borderRadius: 60,
  
    // 그림자 효과
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.9,
  shadowRadius: 2,
  elevation: 8,
  },
  
  title: {
    fontSize: 23, fontWeight: 'bold', color: 'white'
  },
  card: {
    backgroundColor: 'white', borderRadius: 50, padding: 20,
    marginVertical: 12, flexDirection: 'row', alignItems: 'center'
  },
  infoContainer: {
    flexDirection: 'row', alignItems: 'center'
  },
  imagePlaceholder: {
    width: 70, height: 70, borderRadius: 100, backgroundColor: '#CCC',
    marginRight: 20, resizeMode: 'cover'
  },
  name: {
    fontSize: 16, fontWeight: 'bold'
  },
  iconsContainer: {
    flexDirection: 'row', marginLeft: 'auto'
  },
  icon: {
    width: 30, height: 30, resizeMode: 'contain', marginLeft: 10
  },
  modalContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    
  },
  modalContent: {
    width: 300, padding: 15, backgroundColor: 'white',
    borderRadius: 20, top:50
    
  },
  modalTitle: {
    fontSize: 18, fontWeight: 'bold', marginBottom: 10
  },
  input: {
    width: '100%', borderWidth: 1, borderColor: '#ccc', padding: 10,
    marginBottom: 10, borderRadius: 5
  },
  modalButtons: {
    flexDirection: 'row', justifyContent: 'space-between', width: '100%'
  },
  cancelButton: {
    flex: 1, backgroundColor: 'red', padding: 10, borderRadius: 5,
    alignItems: 'center', marginRight: 5, marginTop: 10
  },
  addButton: {
    flex: 1, backgroundColor: '#405623', padding: 10,
    borderRadius: 5, alignItems: 'center', marginLeft: 5, marginTop: 10
  },
  buttonText: {
    color: 'white', fontWeight: 'bold'
  },
  imageTouchable: {
    width: '100%', alignItems: 'center', marginBottom: 10
  },
  imagePreview: {
    width: 150, height: 150, borderRadius: 10, resizeMode: 'cover'
  },
  imageButton: {
    backgroundColor: '#CCC', width: '100%', padding: 20,
    borderRadius: 5, alignItems: 'center'
  },
  imageButtonText: {
    marginTop: 10, fontSize: 16, color: 'white'
  },
  label: {
    fontSize: 16, fontWeight: 'bold', marginBottom: 5,
    alignSelf: 'flex-start'
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    width: '100%', marginBottom: 10
  },
  iconSelectable: {
    width: 50, height: 50, marginBottom: 10, resizeMode: 'contain'
  },
  iotContainer: {
    alignItems: 'center', marginVertical: 10
  },
  iotIcon: {
    width: 60, height: 60, resizeMode: 'contain'
  },
  iotText: {
    marginTop: 5, fontSize: 16, fontWeight: 'bold', color: '#333'
  },
  detailImage: {
    width: 160, height: 160, borderRadius: 100, marginBottom: 10
  },
  detailName: {
    fontSize: 20, fontWeight: 'bold', marginTop: 10
  },
  detailDesc: {
    fontSize: 14, color: '#999', marginBottom: 20
  },
  detailText: {
    fontSize: 16, marginBottom: 10
  },
  badge: {
    backgroundColor: '#99BBFF', paddingHorizontal: 12,
    paddingVertical: 5, borderRadius: 15, color: 'white', marginBottom: 10
  },
  selectButton: {
    backgroundColor: '#DDEEFF', padding: 10,
    borderRadius: 20, alignItems: 'center', marginBottom: 10
  },
  selectButtonText: {
    color: '#333', fontWeight: 'bold'
  },
  dayScroll: {
    marginBottom: 10
  },
  dayButton: {
    backgroundColor: '#AACCEE', borderRadius: 15, padding: 10, marginRight: 10
  },
  dayText: {
    color: 'white', fontWeight: 'bold'
  },

  titleContainer: {
    marginLeft: 13,
    
  },

  subtitle: {
    color: 'white',
    fontSize: 14,
    // ✅ 'normal'보다 더 가는 '300'으로 설정합니다.
    // (앱에 light, regular, bold 등 다양한 굵기의 폰트가 로드되어 있어야 적용됩니다.)
    fontWeight: '100', 
    marginTop: 5,
    opacity: 0.9,
  },
  // 달력누를 때 스타일
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    height: 100,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 15,
  },
  buttonWrapper: {
    marginLeft: 10,
  },

  calendarContainer: {
    backgroundColor: '#ffffff',     // 다른 카드들과 동일하게 흰색 배경
    borderRadius: 30,               // ✅ 앱의 다른 요소처럼 매우 둥글게
    marginHorizontal: 20,
    paddingVertical: 20,            // ✅ 상하 여백을 paddingVertical로 조정
    paddingHorizontal: 5,           // ✅ 좌우 여백을 paddingHorizontal로 조정
    marginBottom: 10,               // 아래 식물 리스트와의 간격
    
    // 그림자 효과 (Android)
    elevation: 3,

    // 그림자 효과 (iOS)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
},

todayContainer: {
  width: 32,              // 네모의 너비
  height: 32,             // 네모의 높이
  borderRadius: 20,        // 약간 둥근 네모를 위한 값
  backgroundColor: '#68876A', // 부드러운 회색 배경
  justifyContent: 'center', // 텍스트를 중앙에 (수직)
  alignItems: 'center',   // 텍스트를 중앙에 (수평)
},
todayText: {
  fontSize: 16,
  //fontWeight: 'bold',     // 오늘 날짜는 굵게
  color: '#ffffff',      // 앱의 메인 녹색 컬러로 강조
},
  plantListContainer: {
    flex: 1,
    marginHorizontal: 20,
    paddingRight: 15,
    paddingLeft: 15,
    paddingBottom: 110
  },
  optionsButton: {
  position: 'absolute',
  top: 10,
  right: 10,
  zIndex: 10,
  },

  optionsMenu: {
    position: 'absolute',
    top: 40,
    right: 10,
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  optionItem: {
    fontSize: 16,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },

  // DiaryScreenStyles.js에 추가할 스타일
dateInfoContainer: {
  backgroundColor: 'white',
  borderRadius: 15,
  padding: 15,
  margin: 10,
  marginTop: 0,
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.1,
  shadowRadius: 3,
  elevation: 3,
},

dateInfoHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 15,
  borderBottomWidth: 1,
  borderBottomColor: '#f0f0f0',
  paddingBottom: 10,
},

dateInfoTitle: {
  fontSize: 16,
  fontWeight: 'bold',
  color: '#333',
},

plantInfoCard: {
  backgroundColor: '#f9f9f9',
  borderRadius: 10,
  padding: 15,
},

plantCardHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 15,
},

plantCardImage: {
  width: 60,
  height: 60,
  borderRadius: 30,
  marginRight: 15,
},

plantCardImagePlaceholder: {
  width: 60,
  height: 60,
  borderRadius: 30,
  backgroundColor: '#e0e0e0',
  justifyContent: 'center',
  alignItems: 'center',
  marginRight: 15,
},

plantCardInfo: {
  flex: 1,
},

plantCardName: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#333',
  marginBottom: 5,
},

plantCardDetail: {
  fontSize: 14,
  color: '#666',
},

observationSection: {
  marginBottom: 15,
},

observationTitle: {
  fontSize: 16,
  fontWeight: 'bold',
  color: '#333',
  marginBottom: 10,
},

observationText: {
  fontSize: 14,
  color: '#555',
  lineHeight: 20,
  backgroundColor: 'white',
  padding: 10,
  borderRadius: 8,
  borderLeftWidth: 3,
  borderLeftColor: '#405623',
},

plantCardActions: {
  flexDirection: 'row',
  justifyContent: 'space-between',
},

editButton: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#e8f5e8',
  paddingHorizontal: 15,
  paddingVertical: 8,
  borderRadius: 20,
  borderWidth: 1,
  borderColor: '#405623',
},

editButtonText: {
  marginLeft: 5,
  color: '#405623',
  fontWeight: '500',
},

deleteButton: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#ffe8e8',
  paddingHorizontal: 15,
  paddingVertical: 8,
  borderRadius: 20,
  borderWidth: 1,
  borderColor: '#FF6B6B',
},

deleteButtonText: {
  marginLeft: 5,
  color: '#FF6B6B',
  fontWeight: '500',
},

noDataCard: {
  alignItems: 'center',
  padding: 20,
  backgroundColor: '#f9f9f9',
  borderRadius: 10,
},

noDataText: {
  fontSize: 16,
  color: '#666',
  marginTop: 10,
  textAlign: 'center',
},

noDataSubText: {
  fontSize: 14,
  color: '#999',
  marginTop: 5,
  textAlign: 'center',
},

inputWithLabel: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 15,
},

inputLabel: {
  width: 100,
  fontSize: 16,
  fontWeight: 'bold',
  color: '#333',
},

inputUnit: {
  marginLeft: 10,
  fontSize: 16,
  color: '#333',
},
});

export default styles;
