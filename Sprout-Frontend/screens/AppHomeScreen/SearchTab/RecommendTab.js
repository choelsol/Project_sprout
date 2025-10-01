// components/RecommendTabs.js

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

// ✅ 아래 StyleSheet 부분이 수정되었습니다.
const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'center', // 버튼들을 중앙으로 모읍니다.
    alignItems: 'center',
    marginVertical: 5,
  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 50, // 더 둥글게 만들어줍니다.
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: '#344221',
    marginHorizontal: 8, // 버튼 사이에 수평 간격을 줍니다.
  },
  activeTabButton: {
    backgroundColor: '#DBDEAF',
  },
  tabButtonText: {
    color: '#FFFFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  activeTabButtonText: {
    color: '#344221',
  },
});

export default RecommendTab;