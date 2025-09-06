import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MyPlantsScreen from './MyPlantsScreen';
import SearchScreen from './SearchTab/SearchScreen';
import DiaryScreen from './DiaryScreen';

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
              ? options.tabBarIcon({ focused: isFocused, color: isFocused ? '#FFFFFF' : '#12491E' })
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

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#4C9923',
    height: 77,
    borderRadius: 38,
    marginHorizontal: 3,
    marginBottom: 25,
    paddingHorizontal: 9,
    paddingTop: 18,
    paddingBottom: 20,
    position: 'absolute',
    bottom: 0,
    left: 33,
    right: 33,
    elevation: 0,
    zIndex: 0,
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabIcon: {
    width: 35,
    height: 35,
    transform: [{ scale: 1.1 }],
  },
  activeTabBox: {
    backgroundColor: '#32720F',
    borderRadius: 35,
    height: 60,
    bottom: 10,
    padding: 2,
  },
});

export default AppHomeScreen;