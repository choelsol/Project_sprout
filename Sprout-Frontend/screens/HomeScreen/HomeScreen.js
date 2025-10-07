import React, { useEffect, useState } from 'react';
import {
  View, Text, Image, ImageBackground, TouchableOpacity,
  ActivityIndicator, Alert, Vibration
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import styles from '../../styles/HomeScreenStyles';
import { useIsFocused } from '@react-navigation/native'; // useIsFocused import

export default function HomeScreen({ navigation, route }) {
  const [isReady, setIsReady] = useState(false);
  const [username, setUsername] = useState(null);
  const isFocused = useIsFocused(); // 화면 포커스 여부 확인

  const checkLoginStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        const decodedToken = jwtDecode(token);
        setUsername(decodedToken.username);
        console.log('로그인 상태 확인:', decodedToken.username);
      } else {
        setUsername(null); // 토큰이 없으면 로그아웃 상태로 설정
        console.log('로그인 상태 확인: 토큰 없음');
      }
    } catch (error) {
      console.error('토큰 확인 중 오류:', error);
      setUsername(null);
    }
    setIsReady(true);
  };

  useEffect(() => {
    if (isFocused) {
      checkLoginStatus();
    }
  }, [isFocused]); // isFocused 상태가 변경될 때마다 실행

  // route.params.username이 있을 경우 (로그인 직후)
  useEffect(() => {
    if (route.params?.username) {
      setUsername(route.params.username);
    }
  }, [route.params?.username]);

  if (!isReady) {
    return (
      <View style={[styles.background, { justifyContent: 'center', alignItems: 'center' }]} >
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  const handlePress = () => {
    if (!username) {
      Vibration.vibrate(500); // 0.5초 진동
      Alert.alert("알림", "로그인 먼저 해주세요.");
      return;
    }
    console.log('버튼이 클릭되었습니다.');
    navigation.navigate('AppHomeScreen'); // AppHomeScreen.js로 이동
  };

  const goToLoginScreen = () => {
    console.log('LoginScreen으로 이동');
    navigation.navigate('Login'); // 로그인 화면으로 이동
  };

  //임시로 넣은 코드- 없앨예정//
  const goToInitialScreen = () => {
    console.log('InitialScreen으로 이동');
    navigation.navigate('Initial01'); // initial.js로 이동
  };
  /////////////////////////////////

  return (
    <ImageBackground
      source={require('../../assets/BackGround.png')}
      style={styles.background}
      resizeMode="cover"
      imageStyle={styles.imageStyle}
    >
      {/* 수정 후 코드 */}
      <View style={styles.betaButtonContainer}>
        <TouchableOpacity onPress={goToInitialScreen}> 
          <Text style={styles.betaButtonText}>Beta Test</Text> 
        </TouchableOpacity> 
      </View>

      <TouchableOpacity
        onPress={handlePress}
        style={styles.button}
        hitSlop={{ top: -90, bottom: -95, left: -80, right: -68 }}
      >
        <Image
          source={require('../../assets/Button01.png')}
          style={styles.buttonImage}
        />
      </TouchableOpacity>

      <View style={styles.textContainer}>
        <View style={styles.textRow}>
          {username ? (
            <Text style={styles.sideText}>{username} 님 환영합니다! 🎉</Text>
          ) : (
            <>
              <Text style={styles.sideText}>이미 회원이신가요?    </Text>
              <TouchableOpacity onPress={goToLoginScreen}>
                <Text style={[styles.middleText, { textDecorationLine: 'underline' }]}>
                  여기서 로그인하기
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>©sprout.company</Text>
      </View>
    </ImageBackground>
  );
}
