import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  View,
  ActivityIndicator,
  Alert,
} from 'react-native';
// 1. import 변경: 'react-native-image-picker' 대신 'expo-image-picker'를 사용합니다.
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';

const PLANT_ID_API_KEY = 'nZiN6mNOnRxP0DRJdflQzENP8G6PBEOzWj2MHrAV3tq4BaahyI';

const App = () => {
  const [imageUri, setImageUri] = useState(null);
  const [plantInfo, setPlantInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  // 2. 카메라 실행 함수 전체 변경: expo-image-picker 방식에 맞게 수정합니다.
  const handleOpenCamera = async () => {
    // 2-1. 카메라 접근 권한을 요청합니다.
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert("권한 필요", "앱에서 카메라를 사용하려면 권한을 허용해야 합니다.");
      return;
    }

    // 2-2. 카메라를 실행합니다.
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    // 2-3. 사용자가 사진 선택을 취소하지 않았다면 이미지를 처리합니다.
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      identifyPlant(result.assets[0].uri);
    }
  };


  // Plant.id API로 식물 정보 요청 함수 (이 부분은 수정할 필요 없습니다)
  const identifyPlant = async (uri) => {
    if (!uri) return;
    setLoading(true);
    setPlantInfo(null);

    const formData = new FormData();
    formData.append('images', {
      uri: uri,
      type: 'image/jpeg',
      name: 'plant.jpg',
    });

    try {
      const { data } = await axios.post(
        'https://api.plant.id/v2/identify',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Api-Key': PLANT_ID_API_KEY,
          },
        }
      );

      if (data.suggestions && data.suggestions.length > 0) {
        setPlantInfo(data.suggestions[0]);
      } else {
        Alert.alert('인식 실패', '식물 정보를 찾을 수 없습니다.');
      }
    } catch (error) {
      console.error('API Error: ', error.response ? error.response.data : error.message);
      Alert.alert('오류', '식물 정보를 가져오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>🌱 식물 인식 AI</Text>
      <TouchableOpacity style={styles.button} onPress={handleOpenCamera}>
        <Text style={styles.buttonText}>카메라로 식물 촬영하기</Text>
      </TouchableOpacity>
      {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}
      {loading && <ActivityIndicator size="large" color="#006400" />}
      {plantInfo && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>✨ 인식 결과 ✨</Text>
          <Text style={styles.resultText}>
            이름: <Text style={styles.plantName}>{plantInfo.plant_name}</Text>
          </Text>
          <Text style={styles.resultText}>
            확률: {(plantInfo.probability * 100).toFixed(2)}%
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

// --- 스타일 코드는 여기에 붙여넣으세요 (이전 답변 참고) ---
const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', backgroundColor: '#F5FCFF', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginVertical: 20 },
  button: { backgroundColor: '#228B22', padding: 15, borderRadius: 10, marginBottom: 20 },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  image: { width: 300, height: 300, borderRadius: 10, marginBottom: 20 },
  resultContainer: { marginTop: 20, padding: 20, backgroundColor: '#FFFFFF', borderRadius: 10, width: '100%', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5 },
  resultTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  resultText: { fontSize: 16, marginBottom: 5 },
  plantName: { fontWeight: 'bold', color: '#006400' }
});

export default App;