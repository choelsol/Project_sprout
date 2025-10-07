import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Image, Text, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode'; // 수정된 import
import styles from '../../styles/StartScreenStyles';

export default function StartScreen({ navigation }) {
  useEffect(() => {
    const checkTokenAndNavigate = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        console.log('저장된 토큰:', token);

        if (token) {
          const decodedToken = jwtDecode(token);
          console.log('디코딩된 토큰:', decodedToken);
          const username = decodedToken.username;
          console.log('자동 로그인 성공. 사용자:', username);
          navigation.replace('Home', { username: username });
        } else {
          console.log('저장된 토큰 없음. 로그인 화면으로 이동.');
          // 토큰이 없으면 잠시 스플래시 화면을 보여준 후 로그인 화면으로 이동
          setTimeout(() => {
            navigation.replace('Login');
          }, 1500);
        }
      } catch (error) {
        console.error('토큰 처리 중 오류 발생:', error);
        // 오류 발생 시에도 로그인 화면으로 이동
        setTimeout(() => {
          navigation.replace('Login');
        }, 1500);
      }
    };

    checkTokenAndNavigate();
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image source={require('../../assets/Logo.png')} style={styles.logo} />
      <ActivityIndicator size="large" color="#32720F" style={{ marginTop: 20 }} />
      <Text style={styles.footerText}>©sprout.company</Text>
      <StatusBar style="auto" />
    </View>
  );
}
