import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MyPlantsScreen from './MyPlantsScreen';
import SearchScreen from './SearchTab/SearchScreen';
import DiaryScreen from './DiaryScreen';
import styles from '../../styles/AppHomeScreenStyles';

const Tab = createBottomTabNavigator();

// 커스텀 탭바 컴포넌트
const CustomTabBar = ({ state, descriptors, navigation }) => {
  return (
    <View style={styles.tabBarContainer}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const { options } = descriptors[route.key];

        return (
          <TouchableOpacity
            key={route.key}
            style={[styles.tabItem, isFocused && styles.activeTabBox]}
            onPress={() => navigation.navigate(route.name)}
          >
            {options.tabBarIcon
              ? options.tabBarIcon({ focused: isFocused, color: isFocused ? '#FFFFFF' : '#212915ff' })
              : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const AppHomeScreen = ({ navigation }) => {
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' },  // 탭바 스타일을 숨기지 않음
        }}
        tabBar={(props) => <CustomTabBar {...props} />}
      >
        <Tab.Screen
          name="MyPlants"
          component={MyPlantsScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <Image
                source={require('../../assets/home.png')}
                style={[styles.tabIcon, { tintColor: color }]}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Search"
          component={SearchScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <Image
                source={require('../../assets/search.png')}
                style={[styles.tabIcon, { tintColor: color }]}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Diary"
          component={DiaryScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <Image
                source={require('../../assets/diary.png')}
                style={[styles.tabIcon, { tintColor: color }]}
              />
            ),
          }}
        />
      </Tab.Navigator>
    </View>
  );
};

export default AppHomeScreen;