import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import styles from '../../styles/MyPageStyles';

// const API_BASE_URL = "http://192.168.45.248:9090"; // ✅ 백엔드 API
const API_BASE_URL= "http://3.219.84.242:9090"; // // ✅ NEW EC2 백엔드 API 주소 설정


const MyPage = () => {
  const [userData, setUserData] = useState(null); // ✅ 사용자 정보 저장
  const [isLoading, setIsLoading] = useState(true);
  const [isNotificationOn, setIsNotificationOn] = useState(false);
  const navigation = useNavigation();
  const [newPassword, setNewPassword] = useState(""); // 새 비밀번호 입력을 위한 상태 추가


  useEffect(() => {
    fetchUserData();
  }, []);

  // ✅ 사용자 데이터 불러오기 (세션 유지)
  const fetchUserData = async () => {
    try {
      const token = await AsyncStorage.getItem("authToken"); // JWT 토큰 가져오기
  
      const response = await axios.get(`${API_BASE_URL}/auth/session`, {
        headers: {
          Authorization: `Bearer ${token}`, // ✅ JWT 토큰 포함
        },
      });
  
      if (response.data) {
        setUserData(response.data);
        await AsyncStorage.setItem("userSession", JSON.stringify(response.data));
        setIsLoading(false);
      } else {
        handleSessionExpired();
      }
    } catch (error) {
      handleSessionExpired();
    }
  };
  

  // ✅ 세션 만료 처리
const handleSessionExpired = async () => {
  await AsyncStorage.removeItem("userSession");
  await AsyncStorage.removeItem("authToken"); // 🔥 토큰도 삭제
  Alert.alert("세션 만료", "로그인이 필요합니다.");
  navigation.reset({ index: 0, routes: [{ name: "Login" }] });
  setIsLoading(false);
};

// ✅ 사용자 정보 수정 (username, email, password)
const handleUpdateUserInfo = async (field, value) => {
  if (!value.trim()) {
    Alert.alert("⚠️ 오류", `${field}을(를) 입력해주세요.`);
    return;
  }

  try {
    const token = await AsyncStorage.getItem("authToken");

    const response = await axios.put(
      `${API_BASE_URL}/auth/update-user`,
      { [field]: value },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // ✅ JWT 포함
        },
      }
    );

    if (response.status === 200) {
      Alert.alert("✅ 수정 완료!", `${field}이(가) 변경되었습니다.`);
      fetchUserData(); // 다시 불러오기
    } else {
      Alert.alert("⚠️ 수정 실패", response.data.message || "변경할 수 없습니다.");
    }
  } catch (error) {
    console.log("🚨 수정 오류:", error.response?.data || error);
    Alert.alert("⚠️ 서버 오류", error.response?.data?.message || "수정 중 오류가 발생했습니다.");
  }
};

// ✅ 로그아웃
const handleLogout = async () => {
  try {
    console.log("🔴 로그아웃 눌림"); // ← 로그 확인용
    await AsyncStorage.removeItem("authToken"); // ✅ 토큰 삭제
    await AsyncStorage.removeItem("userSession");
    Alert.alert("로그아웃 완료", "다시 로그인해주세요.");
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  } catch (error) {
    Alert.alert("⚠️ 로그아웃 실패", "서버 오류가 발생했습니다.");
  }
};

// ✅ 계정 탈퇴
const handleDeleteAccount = async () => {
  Alert.prompt(
    "⚠️ 계정 삭제",
    "비밀번호를 입력해주세요:",
    [
      {
        text: "취소",
        style: "cancel",
      },
      {
        text: "삭제",
        onPress: async (inputPassword) => {
          if (!inputPassword.trim()) {
            Alert.alert("⚠️ 오류", "비밀번호를 입력해주세요.");
            return;
          }

          try {
            const token = await AsyncStorage.getItem("authToken");

            const response = await axios.delete(`${API_BASE_URL}/auth/delete-account`, {
              data: { password: inputPassword },
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`, // ✅ JWT 포함
              },
            });

            if (response.status === 200) {
              Alert.alert("✅ 계정 삭제 완료", "계정이 삭제되었습니다.");
              await AsyncStorage.removeItem("authToken");
              await AsyncStorage.removeItem("userSession");
              navigation.reset({ index: 0, routes: [{ name: "Login" }] });
            }
          } catch (error) {
            console.log("🚨 계정 삭제 오류:", error.response?.data || error);
            Alert.alert("⚠️ 오류", error.response?.data?.message || "계정 삭제 중 오류가 발생했습니다.");
          }
        },
      },
    ],
    "secure-text"
  );
};

const handleBackPress = () => {
  navigation.navigate("AppHomeScreen");
};

if (isLoading) {
  return (
    <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
      <ActivityIndicator size="large" color="#32720F" />
    </View>
  );
}


  return (
    <View style={styles.container}>
      {/* 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress}>
          <Image
            source={require('../../assets/back_icon2.png')}
            style={styles.backButton}
          />
        </TouchableOpacity>

        <Text style={styles.headerText}>설정</Text>
      </View>

      {/* ✅ 로그인된 사용자 username 표시 */}
      <Text style={styles.welcomeText}>{userData?.username}님 환영합니다!</Text>

      {/* 알림 온/오프 버튼 */}
      <View style={styles.notificationBox}>
        <View style={styles.notificationContainer}>
          <Text style={styles.label}>알림 (off/on)</Text>
          <TouchableOpacity
            style={[
              styles.notificationButton,
              { backgroundColor: isNotificationOn ? '#32720F' : '#CCC' },
            ]}
            onPress={() => setIsNotificationOn(prev => !prev)}
          >
            <View style={[
              styles.notificationCircle,
              { transform: [{ translateX: isNotificationOn ? 30 : 0 }] },
            ]} />

          </TouchableOpacity>
        </View>
      </View>

      {/* 사용자 정보 수정 */}
      <View style={styles.infoBox}>
        <Text style={styles.infoHeader}>정보 수정</Text>

        {/* 유저이름 */}

        <View style={styles.infoContainer}>
          <Text style={styles.label}>이름</Text>
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} value={userData?.username}
              onChangeText={(text) => setUserData({ ...userData, username: text })} />
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => handleUpdateUserInfo("username", userData.username)}
            >
              <Text style={styles.buttonText}>수정</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 이메일 */}

        <View style={styles.infoContainer}>
          <Text style={styles.label}>이메일</Text>
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} value={userData?.email}
              onChangeText={(text) => setUserData({ ...userData, email: text })} />
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => handleUpdateUserInfo("email", userData.email)}
            >
              <Text style={styles.buttonText}>수정</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 비밀번호 */}

        <View style={styles.infoContainer}>
          <Text style={styles.label}>비밀번호</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={newPassword} // 기존 저장된 값이 아니라 사용자가 새로 입력
              secureTextEntry
              placeholder="새 비밀번호 입력"
              onChangeText={setNewPassword} // 비밀번호 값 따로 관리
            />
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => handleUpdateUserInfo("password", newPassword)}
            >
              <Text style={styles.buttonText}>수정</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 로그아웃 & 탈퇴 */}
      <View style={styles.logoutDeleteContainer}>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutDeleteText}>로그아웃</Text>
        </TouchableOpacity>
        <Text style={styles.separator}>|</Text>
        <TouchableOpacity onPress={handleDeleteAccount}>
          <Text style={styles.deleteText}>탈퇴하기</Text>
        </TouchableOpacity>
      </View>

      {/* 로고 */}
      <Image source={require('../../assets/Logo_grey.png')} style={styles.logo} />

    </View>
  );
};


export default MyPage;