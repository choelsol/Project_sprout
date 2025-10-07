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
  Linking,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';


const PLANT_ID_API_KEY = '4JC9zqdXKFgJkUaFNVogaB0sISA6bcA7UmZTkCE856N9AfHX9t';

const App = () => {
  const [imageUri, setImageUri] = useState(null);
  const [plantInfo, setPlantInfo] = useState(null);
  const [loading, setLoading] = useState(false);


  const handleOpenCamera = async () => {
    console.log("카메라 버튼 클릭됨");
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("권한 필요", "앱에서 카메라를 사용하려면 권한을 허용해야 합니다.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    console.log(result);
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
      identifyPlant(result.assets[0].uri);
    } else {
      Alert.alert("촬영 취소 또는 오류", "이미지를 가져오지 못했습니다.");
    }
  };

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
    formData.append('lang', 'ko');
    const plantDetails = ['common_names', 'url', 'description'];
    plantDetails.forEach(detail => {
      formData.append('plant_details', detail);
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
        {/* 3. 버튼 텍스트를 원래대로 수정했습니다. */}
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
          {plantInfo.plant_details.common_names && (
            <Text style={styles.resultText}>
              일반명: {plantInfo.plant_details.common_names.join(', ')}
            </Text>
          )}
          <Text style={styles.resultText}>
            확률: {(plantInfo.probability * 100).toFixed(2)}%
          </Text>
          {plantInfo.plant_details.description && (
            <Text style={styles.descriptionText}>
              {plantInfo.plant_details.description.value}
            </Text>
          )}
          {plantInfo.plant_details.url && (
            <TouchableOpacity onPress={() => Linking.openURL(plantInfo.plant_details.url)}>
              <Text style={styles.linkText}>자세히 보기 (위키피디아)</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', backgroundColor: '#E9EAC7', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginVertical: 20 },
  button: { backgroundColor: '#32720F', padding: 15, borderRadius: 10, marginBottom: 20 },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  image: { width: 300, height: 300, borderRadius: 10, marginBottom: 20 },
  resultContainer: { marginTop: 20, padding: 20, backgroundColor: '#E9EAC7', borderRadius: 10, width: '100%', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5 },
  resultTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  resultText: { fontSize: 16, marginBottom: 5, textAlign: 'center' },
  plantName: { fontWeight: 'bold', color: '#006400' },
  descriptionText: {
    fontSize: 14,
    color: '#555',
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  linkText: {
    fontSize: 15,
    color: '#1E90FF',
    marginTop: 15,
    fontWeight: 'bold',
  }
});

export default App;