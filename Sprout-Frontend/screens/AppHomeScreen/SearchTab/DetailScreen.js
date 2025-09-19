import React, { useEffect, useState } from 'react';
import { View, Text, Image, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import axios from 'axios';
import xml2js from 'xml2js';  // xml2js 라이브러리 임포트
import styles from '../../../styles/DetailScreenStyles';

const DetailScreen = ({ route, navigation }) => {
    const { item } = route.params; // SearchScreen에서 넘겨받은 plant 데이터
    const [plantDetails, setPlantDetails] = useState(null); // 상세 정보 상태
    const [loading, setLoading] = useState(true);

    // 이미지 URL을 얻는 함수
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/100';
        const imageUrls = url.split('|');
        return imageUrls[0].startsWith('http') ? imageUrls[0] : `http://nongsaro.go.kr${imageUrls[0]}`;
    };

    // 상세 정보를 가져오는 함수
    const fetchPlantDetails = async () => {
        setLoading(true);
        const apiKey = '20250228AE7XDRGIMGFOSM9SITT2OQ'; // 발급받은 API Key
        const url = `http://api.nongsaro.go.kr/service/garden/gardenDtl?cntntsNo=${item.cntntsNo}&apiKey=${apiKey}`;
    
        console.log('API 호출 URL:', url); // API 호출 URL 로그 추가

        try {
            const response = await axios.get(url);
            console.log("API 응답:", response.data); // 응답 로그 추가

            // XML을 JSON으로 변환
            xml2js.parseString(response.data, { trim: true, explicitArray: false }, (err, result) => {
                if (err) {
                    console.error('XML 파싱 오류:', err);
                    setLoading(false);
                    return;
                }

                const details = result?.response?.body?.item;
                if (details) {
                    setPlantDetails(details);
                } else {
                    console.log('상세 정보가 없습니다.');
                }
            });
        } catch (error) {
            console.error('API 호출 실패:', error);
        } finally {
            setLoading(false);
        }
    };

    // 화면이 처음 렌더링될 때 상세 정보 가져오기
    useEffect(() => {
        fetchPlantDetails();
    }, [item]);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    // 상세 정보가 없는 경우 처리
    if (!plantDetails) {
        return (
            <View style={styles.container}>
                <Text>상세 정보를 불러오는 데 실패했습니다.</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {/* 뒤로가기 버튼 */}
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Image source={require('../../../assets/back_icon2.png')} style={styles.backButtonImage} />
            </TouchableOpacity>
    
            {/* 이미지 감싸는 View 추가 */}
            <View style={styles.imageContainer}>
                <Image source={{ uri: getImageUrl(item.rtnFileUrl) }} style={styles.image} />
            </View>
    
            {/* 🔽 이미지 아래로 제목 이동 */}
            <View style={styles.titleContainer}>
                <Text style={styles.title}>{plantDetails.plntbneNm}</Text>
            </View>
    
            <View style={styles.detailContainer}>
                {/* 각 항목을 감싸는 박스 */}
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>식물학명: {plantDetails.plntbneNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>식물영명: {plantDetails.plntzrNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>생육온도: {plantDetails.grwhTpCodeNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>겨울최저온도: {plantDetails.winterLwetTpCodeNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>습도: {plantDetails.hdCodeNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>토양정보: {plantDetails.soilInfo || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>과명: {plantDetails.fmlCodeNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>원산지: {plantDetails.orgplceInfo || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>성장 높이: {plantDetails.growthHgInfo || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>성장 넓이: {plantDetails.growthAraInfo || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>잎 형태: {plantDetails.lefStleInfo || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>물주기(봄): {plantDetails.watercycleSprngCodeNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>물주기(여름): {plantDetails.watercycleSummerCodeNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>물주기(가을): {plantDetails.watercycleAutumnCodeNm || '정보 없음'}</Text>
                </View>
                <View style={styles.detailBox}>
                    <Text style={styles.detailText}>물주기(겨울): {plantDetails.watercycleWinterCodeNm || '정보 없음'}</Text>
                </View>
            </View>
        </ScrollView>
    );
};

export default DetailScreen;
