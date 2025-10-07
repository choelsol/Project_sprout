import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  Alert,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import styles from "../../styles/LoginScreenStyles";
import { API_BASE_URL } from "../../constants/auth"; // ✅ 중앙 관리 주소 가져오기


export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    const checkTokenSession = async () => {
      const token = await AsyncStorage.getItem("authToken");
      if (token) {
        checkSessionWithToken(token);
      } else {
        setIsLoading(false);
      }
    };

    checkTokenSession();
  }, []);

  // ✅ JWT 토큰으로 사용자 정보 확인
  const checkSessionWithToken = async (token) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/auth/session`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 200) {
        console.log("✅ 자동 로그인 성공:", response.data.username);
        await AsyncStorage.setItem("userSession", JSON.stringify(response.data));
        navigation.reset({
          index: 0,
          routes: [{ name: "Home", params: { username: response.data.username } }],
        });
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.log("🚨 자동 로그인 실패:", error.response?.data || error.message);
      setIsLoading(false);
    }
  };

  // ✅ 로그인 처리
  const handleLogin = async () => {
    // ✅ 1. 로그인 시도 직전, 입력된 이메일과 비밀번호를 확인합니다.
    console.log('--- 로그인 시도 ---');
    console.log('이메일:', email);
    console.log('비밀번호:', password);

    if (!email || !password) {
      Alert.alert("오류", "이메일과 비밀번호를 모두 입력해주세요.");
      return;
    }

    try {
      // ✅ 2. 서버에 로그인 요청을 보냅니다.
      const response = await axios.post("http://54.224.76.10:9090/auth/login", {
        email,
        password,
      });

      // ✅ 3. 서버로부터 받은 응답 전체를 확인합니다. (토큰이 여기에 있어야 합니다)
      console.log('--- 서버 응답 ---');
      console.log('응답 데이터:', JSON.stringify(response.data, null, 2));

      const { token, username } = response.data;

      if (token) {
        // ✅ 4. 토큰 저장 직전, 토큰 값을 확인합니다.
        console.log('--- 토큰 저장 ---');
        console.log('저장할 토큰:', token);
        
        await AsyncStorage.setItem("authToken", token);
        await AsyncStorage.setItem("userSession", JSON.stringify({ username, email }));
        
        console.log('--- 로그인 성공 ---');
        navigation.replace('Home', { username: username });
      } else {
        // 토큰이 없는 경우 (이런 경우는 거의 없지만, 방어 코드)
        console.error('오류: 서버 응답에 토큰이 없습니다.');
        Alert.alert("로그인 실패", "서버로부터 토큰을 받지 못했습니다. 다시 시도해주세요.");
      }
    } catch (error) {
      // ✅ 5. 에러 발생 시, 에러 객체 전체를 확인합니다.
      console.error('--- 로그인 에러 ---');
      if (error.response) {
        // 서버가 응답을 보냈지만, 상태 코드가 2xx가 아닌 경우
        console.error('에러 응답 데이터:', JSON.stringify(error.response.data, null, 2));
        console.error('에러 상태 코드:', error.response.status);
        Alert.alert("로그인 실패", error.response.data.message || "이메일 또는 비밀번호가 올바르지 않습니다.");
      } else if (error.request) {
        // 요청은 보냈지만, 응답을 받지 못한 경우 (네트워크 문제 등)
        console.error('에러 요청:', error.request);
        Alert.alert("네트워크 오류", "서버에 연결할 수 없습니다. 네트워크 상태를 확인해주세요.");
      } else {
        // 요청을 설정하는 중에 에러가 발생한 경우
        console.error('요청 설정 에러:', error.message);
        Alert.alert("오류", "로그인 요청 중 문제가 발생했습니다.");
      }
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#32720F" />
      </View>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} scrollEnabled={true}>
          <View style={styles.container}>
            <TouchableOpacity onPress={() => navigation.navigate("Home")}>
              <Image source={require('../../assets/Logo.png')} style={styles.logo} />
            </TouchableOpacity>

            <Text style={styles.headerText}>환영해요!</Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="이메일 ~@.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="비밀번호"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleLogin}>
              <Text style={styles.buttonText}>로그인</Text>
            </TouchableOpacity>

            <View style={styles.textContainer}>
              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={[styles.sideText, { textDecorationLine: "underline" }]}>아이디/비번찾기</Text>
              </TouchableOpacity>
              <Text> & </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={[styles.middleText, { textDecorationLine: "underline" }]}>회원가입하기</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>©sprout.company</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}