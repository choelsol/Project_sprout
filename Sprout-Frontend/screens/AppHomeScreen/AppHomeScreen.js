import React from 'react';
import { View, Image, Dimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import MyPlantsScreen from './MyPlantsScreen';
import SearchScreen from './SearchTab/SearchScreen';
import DiaryScreen from './DiaryScreen';
import styles from '../../styles/AppHomeScreenStyles';

const Tab = createBottomTabNavigator();

// 커스텀 탭바 컴포넌트
const CustomTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width;

  // 탭바의 너비를 화면 너비의 80%로 설정
  const tabBarWidth = screenWidth * 0.8;

  return (
    // ✅ 1. '투명 액자' 역할을 하는 tabBarOverlay View를 만듭니다.
    // 여기에 하단 여백을 동적으로 적용합니다.
    <View style={[styles.tabBarOverlay, { paddingBottom: insets.bottom > 0 ? insets.bottom : 10 }]}>
      {/* ✅ 2. 실제 탭바 View입니다. 너비를 동적으로 설정합니다. */}
      <View style={[styles.tabBarContainer, { width: tabBarWidth }]}>
        {state.routes.map((route, index) => {
          // ... (내부 로직은 이전과 동일)
          const isFocused = state.index === index;
          const { options } = descriptors[route.key];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              style={styles.tabItem}
              onPress={onPress}
            >
              <View style={[styles.iconContainer, isFocused && styles.activeTabBox]}>
                <Image
                  source={options.tabBarIconSource}
                  style={[
                    styles.tabIcon,
                    { tintColor: isFocused ? '#212915ff' : '#FFFFFF' }
                  ]}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};


const AppHomeScreen = ({ route }) => {
  // ✅ [로그 추가] AppHomeScreen이 route.params를 통해 데이터를 받았는지 확인합니다.
  console.log("📮 AppHomeScreen이 받은 데이터:", route.params?.surveyData);

  const { surveyData } = route.params || {};

  return (
    <Tab.Navigator
        screenOptions={{
          headerShown: false,
        }}
        tabBar={(props) => <CustomTabBar {...props} />}
      >
        <Tab.Screen
          name="MyPlants"
          component={MyPlantsScreen}
          options={{
            tabBarIconSource: require('../../assets/home.png'),
          }}
        />
        <Tab.Screen
          name="Search"
          component={SearchScreen}
          initialParams={{ surveyData }}
          options={{
            tabBarIconSource: require('../../assets/search.png'),
          }}
        />
        <Tab.Screen
          name="Diary"
          component={DiaryScreen}
          options={{
            tabBarIconSource: require('../../assets/diary.png'),
          }}
        />
      </Tab.Navigator>
  );
};

export default AppHomeScreen;