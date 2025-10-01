// // components/RecommendTabs.js

// import React from 'react';
// import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

// const RecommendTab = ({ activeTab, setActiveTab, setAllResults, masterPlantList, mockRecommendations, setSText }) => {
  
//   const handleRecommendPress = () => {
//     setActiveTab('recommend');
//     setSText(''); // 추천 탭 클릭 시 검색어 초기화
//     setAllResults(mockRecommendations);
//   };

//   const handleAllPress = () => {
//     setActiveTab('all');
//     setAllResults(masterPlantList);
//   };

//   return (
//     <View style={styles.tabContainer}>
//       {/* 전체 탭 */}
//       <TouchableOpacity
//         style={[styles.tabButton, activeTab === 'all' && styles.activeTabButton]}
//         onPress={handleAllPress}
//       >
//         <Text style={[styles.tabButtonText, activeTab === 'all' && styles.activeTabButtonText]}>
//           전체
//         </Text>
//       </TouchableOpacity>

//       {/* 추천 탭 */}
//       <TouchableOpacity
//         style={[styles.tabButton, activeTab === 'recommend' && styles.activeTabButton]}
//         onPress={handleRecommendPress}
//       >
//         <Text style={[styles.tabButtonText, activeTab === 'recommend' && styles.activeTabButtonText]}>
//           추천
//         </Text>
//       </TouchableOpacity>
//     </View>
//   );
// };

// // ✅ 아래 StyleSheet 부분이 수정되었습니다.
// const styles = StyleSheet.create({
//   tabContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center', // 버튼들을 중앙으로 모읍니다.
//     alignItems: 'center',
//     marginVertical: 5,
//   },
//   tabButton: {
//     paddingVertical: 10,
//     paddingHorizontal: 22,
//     borderRadius: 50, // 더 둥글게 만들어줍니다.
//     borderWidth: 1.5,
//     borderColor: 'transparent',
//     backgroundColor: '#344221',
//     marginHorizontal: 8, // 버튼 사이에 수평 간격을 줍니다.
//   },
//   activeTabButton: {
//     backgroundColor: '#DBDEAF',
//   },
//   tabButtonText: {
//     color: '#FFFFFFFF',
//     fontWeight: 'bold',
//     fontSize: 15,
//   },
//   activeTabButtonText: {
//     color: '#344221',
//   },
// });

// export default RecommendTab;
// components/RecommendTab.js

import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

const RecommendTab = ({ activeTab, setActiveTab, setAllResults, masterPlantList, mockRecommendations, setSText }) => {
  
  const handleRecommendPress = () => {
    setActiveTab('recommend');
    setSText(''); // 추천 탭 클릭 시 검색어 초기화
    setAllResults(mockRecommendations);
  };

  const handleAllPress = () => {
    setActiveTab('all');
    setAllResults(masterPlantList);
  };

  return (
    // ✅ 두 버튼을 감싸는 하나의 컨테이너 View
    <View style={styles.tabContainer}>
      {/* 전체 탭 */}
      <TouchableOpacity
        style={[styles.tabButton, activeTab === 'all' && styles.activeTabButton]}
        onPress={handleAllPress}
      >
        <Text style={[styles.tabButtonText, activeTab === 'all' && styles.activeTabButtonText]}>
          전체
        </Text>
      </TouchableOpacity>

      {/* 추천 탭 */}
      <TouchableOpacity
        style={[styles.tabButton, activeTab === 'recommend' && styles.activeTabButton]}
        onPress={handleRecommendPress}
      >
        <Text style={[styles.tabButtonText, activeTab === 'recommend' && styles.activeTabButtonText]}>
          추천
        </Text>
      </TouchableOpacity>
    </View>
  );
};

// ✅ StyleSheet 부분이 수정되었습니다.
const styles = StyleSheet.create({
  // 이 컨테이너가 이제 두 버튼을 감싸는 박스가 됩니다.
  tabContainer: {
    flexDirection: 'row',      // 버튼들을 가로로 배열
    backgroundColor: '#344221',// 컨테이너의 배경색
    borderRadius: 50,          // 컨테이너를 둥글게
    padding: 6,                // 안쪽 여백을 줘서 선택된 버튼과 테두리 사이에 공간 생성
    marginVertical: -1,
    marginHorizontal: -2,      // 화면 좌우 여백
  },
  // 각 버튼의 기본 스타일
  tabButton: {
    flex: 1,                   // 컨테이너 안에서 동일한 공간을 차지하도록 설정
    paddingVertical: 8,
    borderRadius: 50,          // 버튼 자체도 둥글게
    alignItems: 'center',      // 텍스트를 수평 중앙 정렬
    justifyContent: 'center',  // 텍스트를 수직 중앙 정렬
  },
  // 활성화된(선택된) 버튼에 적용될 스타일
  activeTabButton: {
    backgroundColor: '#DBDEAF', // 활성화 시 배경색 변경
  },
  // 비활성화 상태의 텍스트 스타일
  tabButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  // 활성화 상태의 텍스트 스타일
  activeTabButtonText: {
    color: '#344221', // 활성화 시 텍스트 색상 변경
  },
});

export default RecommendTab;