import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  // ✅ 1. 화면 하단 전체를 덮는 '투명 액자' 스타일
  tabBarOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center', 
  },
  // ✅ 2. 실제 탭바는 이제 너비와 모양만 신경 씁니다.
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#405623',
    height: 77,
    paddingHorizontal: 60,
    borderRadius: 38,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  iconContainer: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabIcon: {
    width: 38,
    height: 38,
  },
  activeTabBox: {
    backgroundColor: '#DBDEAF',
    borderRadius: 30,
  },
});

export default styles;