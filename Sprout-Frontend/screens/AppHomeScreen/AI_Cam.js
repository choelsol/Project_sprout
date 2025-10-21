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
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';

const PLANT_ID_API_KEY = 'rliyDg4SD6ZCBcuyjJ6CvnlZ4oopD2a42k4OlXiet2rtiPISx5';

const App = () => {
  const [imageUri, setImageUri] = useState(null);
  const [plantInfo, setPlantInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  // 📷 카메라 실행
  const handleOpenCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('권한 필요', '카메라 사용 권한을 허용해야 합니다.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      identifyPlant(result.assets[0].uri);
    }
  };

  // 🌿 Plant.id API 호출 (한글 설명 활성화)
  const identifyPlant = async (uri) => {
    if (!uri) return;
    setLoading(true);
    setPlantInfo(null);

    try {
      const base64Image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        fetch(uri)
          .then(res => res.blob())
          .then(blob => {
            reader.onloadend = () => resolve(reader.result.split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
      });

      const requestData = {
        images: [base64Image],
        modifiers: ['crops_fast', 'similar_images'],
        plant_language: 'ko',
        plant_details: [
          'common_names',
          'taxonomy',
          'watering',
          'watering_general_benchmark',
        ],
      };

      const { data } = await axios.post('https://api.plant.id/v2/identify', requestData, {
        headers: {
          'Content-Type': 'application/json',
          'Api-Key': PLANT_ID_API_KEY,
        },
      });

      if (data.suggestions && data.suggestions.length > 0) {
        setPlantInfo(data.suggestions[0]);
      } else {
        Alert.alert('인식 실패', '식물 정보를 찾을 수 없습니다.');
      }
    } catch (error) {
      console.error('API Error:', error.response ? error.response.data : error.message);
      Alert.alert('오류', '식물 정보를 가져오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>🌱 식물 인식 AI</Text>

        <TouchableOpacity style={styles.button} onPress={handleOpenCamera}>
          <Text style={styles.buttonText}>카메라로 식물 촬영하기</Text>
        </TouchableOpacity>

        {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}
        {loading && <ActivityIndicator size="large" color="#344221" />}

        {plantInfo && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>✨ 인식 결과 ✨</Text>

            <Text style={styles.resultText}>
              이름: <Text style={styles.plantName}>{plantInfo.plant_name}</Text>
            </Text>
            <Text style={styles.resultText}>
              확률: {(plantInfo.probability * 100).toFixed(2)}%
            </Text>

            {plantInfo.plant_details && (
              <View style={{ marginTop: 10 }}>
                {plantInfo.plant_details.common_names && (
                  <Text style={styles.resultText}>
                    🌸 일반 이름: {plantInfo.plant_details.common_names.join(', ')}
                  </Text>
                )}
                {plantInfo.plant_details.taxonomy && (
                  <Text style={styles.resultText}>
                    🌿 분류: {plantInfo.plant_details.taxonomy.kingdom} › {plantInfo.plant_details.taxonomy.family} › {plantInfo.plant_details.taxonomy.genus}
                  </Text>
                )}
                {plantInfo.plant_details.watering && (
                  <Text style={styles.resultText}>
                    💧 물 필요도: 최소 {plantInfo.plant_details.watering.min} ~ 최대 {plantInfo.plant_details.watering.max}
                  </Text>
                )}
                {plantInfo.plant_details.watering_general_benchmark && (
                  <Text style={styles.resultText}>
                    ⏳ 평균 물주기: {plantInfo.plant_details.watering_general_benchmark.value}일마다
                  </Text>
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// --- 스타일 ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5FCFF' },
  scrollContainer: { alignItems: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginVertical: 20 },
  button: { backgroundColor: '#344221', padding: 15, borderRadius: 10, marginBottom: 20 },
  buttonText: { color: '#E9EAC7', fontSize: 18, fontWeight: 'bold' },
  image: { width: 300, height: 300, borderRadius: 10, marginBottom: 20 },
  resultContainer: {
    marginTop: 10,
    backgroundColor: '#E9EAC7',
    borderRadius: 10,
    width: '100%',
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  resultTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  resultText: { fontSize: 16, marginBottom: 6 },
  plantName: { fontWeight: 'bold', color: '#344221' },
});

export default App;
