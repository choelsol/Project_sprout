// import React from 'react';
// import { View, Image, Dimensions, TouchableOpacity } from 'react-native';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';

// import MyPlantsScreen from './MyPlantsScreen';
// import SearchScreen from './SearchTab/SearchScreen';
// import DiaryScreen from './DiaryScreen';
// import AI_chatbotScreen from './AI_chatbot';

// import styles from '../../styles/AppHomeScreenStyles';

// const Tab = createBottomTabNavigator();

// // 커스텀 탭바 컴포넌트
// const CustomTabBar = ({ state, descriptors, navigation }) => {
//   const insets = useSafeAreaInsets();
//   const screenWidth = Dimensions.get('window').width;

//   // 탭바의 너비를 화면 너비의 85% 정도로 설정 (조절 가능)
//   const tabBarWidth = screenWidth * 0.85;

//   return (
//     // 화면 하단에 안전 영역(safe area)을 고려한 투명 컨테이너
//     <View style={[styles.tabBarOverlay, { paddingBottom: insets.bottom > 0 ? insets.bottom : 15 }]}>
//       {/* 실제 탭바: 동적으로 계산된 너비를 적용 */}
//       <View style={[styles.tabBarContainer, { width: tabBarWidth }]}>
//         {state.routes.map((route, index) => {
//           const { options } = descriptors[route.key];
//           const isFocused = state.index === index;

//           const onPress = () => {
//             const event = navigation.emit({
//               type: 'tabPress',
//               target: route.key,
//               canPreventDefault: true,
//             });

//             if (!isFocused && !event.defaultPrevented) {
//               navigation.navigate(route.name, route.params);
//             }
//           };

//           return (
//             <TouchableOpacity
//               key={route.key}
//               accessibilityRole="button"
//               accessibilityState={isFocused ? { selected: true } : {}}
//               onPress={onPress}
//               style={styles.tabItem} // 각 탭 아이템이 공간을 나눠 가짐
//             >
//               {/* ✅ 선택되었을 때만 배경(activeTabBox)을 렌더링 */}
//               {isFocused && <View style={styles.activeTabBox} />}
//               <Image
//                 source={options.tabBarIconSource}
//                 style={[
//                   styles.tabIcon,
//                   { tintColor: isFocused ? '#212915ff' : '#FFFFFF' }
//                 ]}
//               />
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     </View>
//   );
// };

// const AppHomeScreen = ({ route }) => {
//   // ✅ [로그 추가] AppHomeScreen이 route.params를 통해 데이터를 받았는지 확인합니다.
//   console.log("📮 AppHomeScreen이 받은 데이터:", route.params?.surveyData);
//   const { surveyData } = route.params || {};

//   return (
//     <Tab.Navigator
//       screenOptions={{ headerShown: false }}
//       tabBar={(props) => <CustomTabBar {...props} />}
//     >
//       <Tab.Screen
//         name="MyPlants"
//         component={MyPlantsScreen}
//         options={{ tabBarIconSource: require('../../assets/home.png') }}
//       />
//       <Tab.Screen
//         name="Search"
//         component={SearchScreen}
//         initialParams={{ surveyData }}
//         options={{ tabBarIconSource: require('../../assets/search.png') }}
//       />
//       <Tab.Screen
//         name="Diary"
//         component={DiaryScreen}
//         options={{ tabBarIconSource: require('../../assets/diary.png') }}
//       />
//       <Tab.Screen
//         name="AI_chatbot"
//         component={AI_chatbotScreen}
//         options={{ tabBarIconSource: require('../../assets/chatbot.png') }}
//       />
//     </Tab.Navigator>
//   );
// };

// export default AppHomeScreen;
import React, { useState, useEffect } from 'react';
import { View, Image, Dimensions, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigationState } from '@react-navigation/native';

import MyPlantsScreen from './MyPlantsScreen';
import SearchScreen from './SearchTab/SearchScreen';
import DiaryScreen from './DiaryScreen';
import AI_chatbotScreen from './AI_chatbot';

import styles from '../../styles/AppHomeScreenStyles';

const Tab = createBottomTabNavigator();

// 커스텀 탭바 컴포넌트 (수정 없음)
const CustomTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width;
  const tabBarWidth = screenWidth * 0.85;

  return (
    <View style={[styles.tabBarOverlay, { paddingBottom: insets.bottom > 0 ? insets.bottom : 15 }]}>
      <View style={[styles.tabBarContainer, { width: tabBarWidth }]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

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
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={styles.tabItem}
            >
              {isFocused && <View style={styles.activeTabBox} />}
              <Image
                source={options.tabBarIconSource}
                style={[
                  styles.tabIcon,
                  { tintColor: isFocused ? '#212915ff' : '#FFFFFF' }
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const AppHomeScreen = ({ route, navigation }) => {
  console.log("📮 AppHomeScreen이 받은 데이터:", route.params?.surveyData);
  const { surveyData } = route.params || {};

  // 탭바 표시 여부 상태
  const [isTabBarVisible, setIsTabBarVisible] = useState(true);

  // tabBarVisible param이 바뀔 때마다 상태 변경
  useEffect(() => {
    const tabBarVisible = route.params?.tabBarVisible;
    if (typeof tabBarVisible === 'boolean') {
      setIsTabBarVisible(tabBarVisible);
    } else {
      setIsTabBarVisible(true);
    }
  }, [route.params?.tabBarVisible]);

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={isTabBarVisible ? (props) => <CustomTabBar {...props} /> : () => null}
    >
      <Tab.Screen
        name="MyPlants"
        options={{ tabBarIconSource: require('../../assets/home.png') }}
      >
        {(props) => <MyPlantsScreen {...props} />}
      </Tab.Screen>
      <Tab.Screen
        name="Search"
        options={{ tabBarIconSource: require('../../assets/search.png') }}
      >
        {(props) => <SearchScreen {...props} surveyData={surveyData} />}
      </Tab.Screen>
      <Tab.Screen
        name="Diary"
        options={{ tabBarIconSource: require('../../assets/diary.png') }}
      >
        {(props) => <DiaryScreen {...props} />}
      </Tab.Screen>
      <Tab.Screen
        name="AI_chatbot"
        options={{ tabBarIconSource: require('../../assets/chatbot.png') }}
      >
        {(props) => <AI_chatbotScreen {...props} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default AppHomeScreen;