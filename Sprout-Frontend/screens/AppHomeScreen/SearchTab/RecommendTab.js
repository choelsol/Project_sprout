import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

// ✅ 1. 받는 props를 단순화합니다.
const RecommendTab = ({ activeTab, setActiveTab, setSText }) => {
  
  // ✅ 2. '추천' 버튼 핸들러: activeTab을 'recommend'로 변경하고 검색어를 초기화합니다.
  const handleRecommendPress = () => {
    setActiveTab('recommend');
    setSText(''); 
  };

  // ✅ 3. '전체' 버튼 핸들러: activeTab을 'all'로만 변경합니다.
  const handleAllPress = () => {
    setActiveTab('all');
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

// 스타일은 기존과 동일합니다.
const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#344221',
    borderRadius: 50,
    padding: 6,
    marginVertical: -1,
    marginHorizontal: -2,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTabButton: {
    backgroundColor: '#DBDEAF',
  },
  tabButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  activeTabButtonText: {
    color: '#344221',
  },
});

export default RecommendTab;