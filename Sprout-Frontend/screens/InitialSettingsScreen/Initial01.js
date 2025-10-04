// import React, { useState, useRef, useEffect } from "react";
// import { View, Text, TouchableOpacity, Image, Dimensions, SafeAreaView } from "react-native";
// import LottieView from "lottie-react-native";
// import PagerView from "react-native-pager-view";
// import { useNavigation } from "@react-navigation/native";
// import styles from "../../styles/Initial01Styles"; // 스타일 파일 임포트

// const { width, height } = Dimensions.get("window");

// const Initial01 = () => {
//     const navigation = useNavigation();
//     const [pageIndex, setPageIndex] = useState(0);
//     const pagerRef = useRef(null);
//     const lottieRef = useRef(null);

//     // 사용자의 선택 데이터를 저장할 상태 변수
//     const [surveyData, setSurveyData] = useState({});

//     // 버튼 클릭 시 선택 값을 저장하고 다음 페이지로 이동하는 함수
//     const handleSelection = (fieldName, value, nextPageIndex) => {
//         setSurveyData(prevData => ({ ...prevData, [fieldName]: value }));
//         if (pagerRef.current) {
//             pagerRef.current.setPage(nextPageIndex);
//         }
//         setPageIndex(nextPageIndex);
//     };

//     // 마지막 페이지에서 로띠 애니메이션 실행 및 화면 전환 로직
//     useEffect(() => {
//         if (pageIndex === 3) {
//             if (lottieRef.current) {
//                 lottieRef.current.play();
//             }
//             const timer = setTimeout(() => {
//                 // ✅ [로그 추가] 데이터를 보내기 직전, 어떤 값이 담겨있는지 확인합니다.
//                 console.log("🚀 Initial01에서 보내는 데이터:", surveyData);
//                 navigation.navigate("AppHomeScreen", { surveyData });
//             }, 3000);
//             return () => clearTimeout(timer);
//         }
//     }, [pageIndex, navigation, surveyData]);

//     return (
//         <SafeAreaView style={styles.container}>
//             {/* 상단 Home 버튼 */}
//             <TouchableOpacity
//                 onPress={() => navigation.navigate("Home")}
//                 style={styles.homeButton}
//             >
//                 <Image source={require("../../assets/back_icon2.png")} style={styles.homeIcon} />
//             </TouchableOpacity>

//             <PagerView
//                 ref={pagerRef}
//                 style={styles.pagerView}
//                 initialPage={0}
//                 onPageSelected={(e) => setPageIndex(e.nativeEvent.position)}
//                 pageMargin={10}
//                 orientation="horizontal"
//             >
//                 {/* 1번째 페이지: 광도 선택 */}
//                 <View key="1" style={styles.page}>
//                     <Text style={styles.pageText}>식물을 어디에</Text>
//                     <Text style={styles.pageText2}>두고 싶으세요?</Text>
//                     <View style={styles.buttonContainer}>
//                         <TouchableOpacity style={styles.button1} onPress={() => handleSelection('lightChkVal', '055001', 1)}>
//                             <Image source={require("../../assets/indoorBt.png")} style={styles.buttonImage} />
//                         </TouchableOpacity>
//                         <TouchableOpacity style={styles.button2} onPress={() => handleSelection('lightChkVal', '055002', 1)}>
//                             <Image source={require("../../assets/verandaBt.png")} style={styles.buttonImage} />
//                         </TouchableOpacity>
//                         <TouchableOpacity style={styles.button3} onPress={() => handleSelection('lightChkVal', '055003', 1)}>
//                             <Image source={require("../../assets/outdoorBt.png")} style={styles.buttonImage} />
//                         </TouchableOpacity>
//                     </View>
//                 </View>

//                 {/* 2번째 페이지: 물주기 주기 선택 */}
// <View key="2" style={styles.page}>
//     <Text style={styles.pageText}>식물에 물을 얼마나</Text>
//     <Text style={styles.pageText2}>자주 줄 수 있나요?</Text>
//     <View style={styles.columnContainer}>
//         {/* 버튼 1 */}
//         <View style={styles.columnCell}>
//             <TouchableOpacity style={styles.cardButton2} onPress={() => handleSelection('waterCycleSel', '053001', 2)}>
//                 <Image source={require('../../assets/icon_water1.png')} style={styles.cardIcon2} />
//                 <View style={styles.textContainer2}>
//                     <Text style={styles.cardText2}>매일 물주기</Text>
//                     <Text style={styles.cardSubText2}>(항상 흙이 젖어있도록)</Text>
//                 </View>
//             </TouchableOpacity>
//         </View>
//         {/* 버튼 2 */}
//         <View style={styles.columnCell}>
//             <TouchableOpacity style={styles.cardButton2} onPress={() => handleSelection('waterCycleSel', '053002', 2)}>
//                 <Image source={require('../../assets/icon_water2.png')} style={styles.cardIcon2} />
//                 <View style={styles.textContainer2}>
//                     <Text style={styles.cardText2}>2~3일에 한 번 물주기</Text>
//                     <Text style={styles.cardSubText2}>(흙을 촉촉하게 유지)</Text>
//                 </View>
//             </TouchableOpacity>
//         </View>
//         {/* 버튼 3 */}
//         <View style={styles.columnCell}>
//             <TouchableOpacity style={styles.cardButton2} onPress={() => handleSelection('waterCycleSel', '053003', 2)}>
//                 <Image source={require('../../assets/icon_water3.png')} style={styles.cardIcon2} />
//                 <View style={styles.textContainer2}>
//                     <Text style={styles.cardText2}>3~5일에 한 번 물주기</Text>
//                     <Text style={styles.cardSubText2}>(흙 표면이 말랐을 때)</Text>
//                 </View>
//             </TouchableOpacity>
//         </View>
//         {/* 버튼 4 */}
//         <View style={styles.columnCell}>
//             <TouchableOpacity style={styles.cardButton2} onPress={() => handleSelection('waterCycleSel', '053004', 3)}>
//                 <Image source={require('../../assets/icon_water4.png')} style={styles.cardIcon2} />
//                 <View style={styles.textContainer2}>
//                     <Text style={styles.cardText2}>5~7일에 한 번 물주기</Text>
//                     <Text style={styles.cardSubText2}>(흙 대부분이 말랐을 때)</Text>
//                 </View>
//             </TouchableOpacity>
//         </View>
//     </View>
// </View>

//                 {/* 3번째 페이지: 식물 형태 선택 */}
//                 <View key="3" style={styles.page}>
//                     <Text style={styles.pageText}>어떤 모양의 식물을</Text>
//                     <Text style={styles.pageText2}>키우고 싶으세요?</Text>
//                     <View style={styles.gridContainer}>
//                         {/* ✅ 원래 구조인 gridCell View 복원 */}
//                         <View style={styles.gridCell}>
//                             <TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054001', 3)}>
//                                 <Image source={require("../../assets/icon_upright.png")} style={styles.cardIcon} />
//                                 <Text style={styles.cardText}>직립형</Text>
//                             </TouchableOpacity>
//                         </View>
//                         <View style={styles.gridCell}>
//                             <TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054002', 3)}>
//                                 <Image source={require("../../assets/icon_shrub.png")} style={styles.cardIcon} />
//                                 <Text style={styles.cardText}>관목형</Text>
//                             </TouchableOpacity>
//                         </View>
//                         <View style={styles.gridCell}>
//                             <TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054003', 3)}>
//                                 <Image source={require("../../assets/icon_vine.png")} style={styles.cardIcon} />
//                                 <Text style={styles.cardText}>덩굴성</Text>
//                             </TouchableOpacity>
//                         </View>
//                         <View style={styles.gridCell}>
//                             <TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054004', 3)}>
//                                 <Image source={require("../../assets/icon_grass.png")} style={styles.cardIcon} />
//                                 <Text style={styles.cardText}>풀모양</Text>
//                             </TouchableOpacity>
//                         </View>
//                         <View style={styles.gridCell}>
//                             <TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054005', 3)}>
//                                 <Image source={require("../../assets/icon_rosette.png")} style={styles.cardIcon} />
//                                 <Text style={styles.cardText}>로제트형</Text>
//                             </TouchableOpacity>
//                         </View>
//                         <View style={styles.gridCell}>
//                             <TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054006', 3)}>
//                                 <Image source={require("../../assets/icon_succulent.png")} style={styles.cardIcon} />
//                                 <Text style={styles.cardText}>다육형</Text>
//                             </TouchableOpacity>
//                         </View>
//                     </View>
//                 </View>

//                 {/* 4번째 페이지: 로딩 애니메이션 */}
//                 <View key="4" style={styles.page}>
//                     <LottieView
//                         ref={lottieRef}
//                         source={require("../../assets/Logo_5.json")}
//                         autoPlay={false}
//                         loop={false}
//                         style={styles.logo}
//                     />
//                 </View>
//             </PagerView>

//             {/* 인디케이터 */}
//             <View style={styles.pagination}>
//                 {[0, 1, 2, 3].map((index) => (
//                     <View
//                         key={index}
//                         style={[styles.dot, { backgroundColor: pageIndex === index ? "#405623" : "#EEF3EB" }]}
//                     />
//                 ))}
//             </View>

//             {/* 하단 텍스트 */}
//             {(pageIndex === 0 || pageIndex === 1 || pageIndex === 2) && (
//                 <View style={styles.textContainer}>
//                     <Text style={styles.hahaText1}>답변을 주신 내용을 분석하여</Text>
//                     <Text style={styles.hahaText2}>식물을 추천드릴게요</Text>
//                 </View>
//             )}

//             {/* 푸터 */}
//             <View style={styles.footer}>
//                 <Text style={styles.footerText}>©sprout.company</Text>
//             </View>
//         </SafeAreaView>
//     );
// };

// export default Initial01;

import React, { useState, useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, Dimensions, SafeAreaView, Alert } from "react-native";
import LottieView from "lottie-react-native";
import PagerView from "react-native-pager-view";
import { useNavigation } from "@react-navigation/native";
import styles from "../../styles/Initial01Styles";

// ✅ 1. 백엔드 통신을 위한 필수 모듈 임포트
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get("window");

// ✅ 2. 백엔드 API 서버 정보 및 토큰 가져오는 함수 추가
const API_BASE_URL = "http://3.219.84.242:9090"; // EC2 서버 주소
const getAuthToken = async () => {
    try {
        return await AsyncStorage.getItem('authToken');
    } catch (e) {
        console.error("AsyncStorage에서 토큰을 가져오는 데 실패했습니다.", e);
        return null;
    }
};

const Initial01 = () => {
    const navigation = useNavigation();
    const [pageIndex, setPageIndex] = useState(0);
    const pagerRef = useRef(null);
    const lottieRef = useRef(null);
    const [surveyData, setSurveyData] = useState({
        lightChkVal: null,
        waterCycleSel: null,
        grwhstleChkVal: null,
    });

    const handleSelection = (fieldName, value, nextPageIndex) => {
        setSurveyData(prevData => ({ ...prevData, [fieldName]: value }));
        if (pagerRef.current) {
            pagerRef.current.setPage(nextPageIndex);
        }
        setPageIndex(nextPageIndex);
    };

    // ✅ 3. 설문 완료 시 로직: 백엔드에 추천 기준을 저장하도록 전면 수정
    useEffect(() => {
        // 마지막 페이지(로딩)가 아니면 아무것도 실행하지 않음
        if (pageIndex !== 3) return;

        lottieRef.current?.play();

        const submitSurveyAndNavigate = async () => {
            const token = await getAuthToken();

            // 3-1. 로그인 상태 확인
            if (!token) {
                Alert.alert(
                    "로그인 필요",
                    "추천 결과를 계정에 저장하려면 로그인이 필요합니다. 로그인하시겠습니까?",
                    [
                        { text: "나중에 할래요", style: 'cancel', onPress: () => navigation.navigate("AppHomeScreen") },
                        { text: "로그인", onPress: () => navigation.navigate("Login") } // 'Login'은 실제 로그인 화면 이름으로 변경해야 합니다.
                    ]
                );
                return;
            }

            // 3-2. 백엔드에 데이터 전송 (try-catch-finally로 안정성 확보)
            try {
                console.log("🚀 백엔드로 보내는 추천 기준 데이터:", surveyData);
                await axios.post(`${API_BASE_URL}/recommendTabs`, surveyData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                console.log("✅ 추천 기준 저장 성공!");

            } catch (error) {
                console.error("🔴 추천 기준 저장 실패:", error.response ? error.response.data : error.message);
                Alert.alert("오류", "추천 정보를 저장하는 중 오류가 발생했습니다.");
            } finally {
                // 3-3. API 호출 성공/실패 여부와 관계없이 SearchScreen으로 이동
                // SearchScreen은 스스로 로그인 유저의 최신 추천 목록을 가져올 것입니다.
                navigation.navigate("AppHomeScreen", {
                    screen: 'SearchTab', // BottomTabNavigator에서 SearchScreen을 감싸는 Stack의 이름
                    params: {
                        screen: 'SearchScreen', // 실제 SearchScreen의 이름
                        params: {
                            // SearchScreen으로 이동 후 '추천' 탭을 바로 활성화시키기 위한 파라미터
                            initialTab: 'recommend'
                        }
                    }
                });
            }
        };

        // 로띠 애니메이션 시간을 고려하여 2초 후에 함수 실행
        const timer = setTimeout(submitSurveyAndNavigate, 2000); 

        // 화면을 벗어나면 타이머를 정리하여 메모리 누수 방지
        return () => clearTimeout(timer);

    }, [pageIndex]); // pageIndex가 변경될 때마다 이 useEffect가 실행됨

    return (
        <SafeAreaView style={styles.container}>
            {/* 상단 Home 버튼 */}
            <TouchableOpacity onPress={() => navigation.navigate("Home")} style={styles.homeButton}>
                <Image source={require("../../assets/back_icon2.png")} style={styles.homeIcon} />
            </TouchableOpacity>

            <PagerView
                ref={pagerRef}
                style={styles.pagerView}
                initialPage={0}
                onPageSelected={(e) => setPageIndex(e.nativeEvent.position)}
                scrollEnabled={false} // 사용자가 직접 스와이프하는 것을 방지
            >
                {/* 1번째 페이지: 광도 선택 */}
                <View key="1" style={styles.page}>
                    <Text style={styles.pageText}>식물을 어디에</Text>
                    <Text style={styles.pageText2}>두고 싶으세요?</Text>
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.button1} onPress={() => handleSelection('lightChkVal', '055001', 1)}>
                            <Image source={require("../../assets/indoorBt.png")} style={styles.buttonImage} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.button2} onPress={() => handleSelection('lightChkVal', '055002', 1)}>
                            <Image source={require("../../assets/verandaBt.png")} style={styles.buttonImage} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.button3} onPress={() => handleSelection('lightChkVal', '055003', 1)}>
                            <Image source={require("../../assets/outdoorBt.png")} style={styles.buttonImage} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 2번째 페이지: 물주기 주기 선택 */}
                <View key="2" style={styles.page}>
                    <Text style={styles.pageText}>식물에 물을 얼마나</Text>
                    <Text style={styles.pageText2}>자주 줄 수 있나요?</Text>
                    <View style={styles.columnContainer}>
                        <TouchableOpacity style={styles.cardButton2} onPress={() => handleSelection('waterCycleSel', '053001', 2)}><Image source={require('../../assets/icon_water1.png')} style={styles.cardIcon2} /><View style={styles.textContainer2}><Text style={styles.cardText2}>매일 물주기</Text><Text style={styles.cardSubText2}>(항상 흙이 젖어있도록)</Text></View></TouchableOpacity>
                        <TouchableOpacity style={styles.cardButton2} onPress={() => handleSelection('waterCycleSel', '053002', 2)}><Image source={require('../../assets/icon_water2.png')} style={styles.cardIcon2} /><View style={styles.textContainer2}><Text style={styles.cardText2}>2~3일에 한 번</Text><Text style={styles.cardSubText2}>(흙을 촉촉하게 유지)</Text></View></TouchableOpacity>
                        <TouchableOpacity style={styles.cardButton2} onPress={() => handleSelection('waterCycleSel', '053003', 2)}><Image source={require('../../assets/icon_water3.png')} style={styles.cardIcon2} /><View style={styles.textContainer2}><Text style={styles.cardText2}>3~5일에 한 번</Text><Text style={styles.cardSubText2}>(흙 표면이 말랐을 때)</Text></View></TouchableOpacity>
                        <TouchableOpacity style={styles.cardButton2} onPress={() => handleSelection('waterCycleSel', '053004', 3)}><Image source={require('../../assets/icon_water4.png')} style={styles.cardIcon2} /><View style={styles.textContainer2}><Text style={styles.cardText2}>5~7일에 한 번</Text><Text style={styles.cardSubText2}>(흙 대부분이 말랐을 때)</Text></View></TouchableOpacity>
                    </View>
                </View>

                {/* 3번째 페이지: 식물 형태 선택 */}
                <View key="3" style={styles.page}>
                    <Text style={styles.pageText}>어떤 모양의 식물을</Text>
                    <Text style={styles.pageText2}>키우고 싶으세요?</Text>
                    <View style={styles.gridContainer}>
                        <View style={styles.gridCell}><TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054001', 3)}><Image source={require("../../assets/icon_upright.png")} style={styles.cardIcon} /><Text style={styles.cardText}>직립형</Text></TouchableOpacity></View>
                        <View style={styles.gridCell}><TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054002', 3)}><Image source={require("../../assets/icon_shrub.png")} style={styles.cardIcon} /><Text style={styles.cardText}>관목형</Text></TouchableOpacity></View>
                        <View style={styles.gridCell}><TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054003', 3)}><Image source={require("../../assets/icon_vine.png")} style={styles.cardIcon} /><Text style={styles.cardText}>덩굴성</Text></TouchableOpacity></View>
                        <View style={styles.gridCell}><TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054004', 3)}><Image source={require("../../assets/icon_grass.png")} style={styles.cardIcon} /><Text style={styles.cardText}>풀모양</Text></TouchableOpacity></View>
                        <View style={styles.gridCell}><TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054005', 3)}><Image source={require("../../assets/icon_rosette.png")} style={styles.cardIcon} /><Text style={styles.cardText}>로제트형</Text></TouchableOpacity></View>
                        <View style={styles.gridCell}><TouchableOpacity style={styles.cardButton} onPress={() => handleSelection('grwhstleChkVal', '054006', 3)}><Image source={require("../../assets/icon_succulent.png")} style={styles.cardIcon} /><Text style={styles.cardText}>다육형</Text></TouchableOpacity></View>
                    </View>
                </View>

                {/* 4번째 페이지: 로딩 애니메이션 */}
                <View key="4" style={styles.page}>
                    <LottieView
                        ref={lottieRef}
                        source={require("../../assets/Logo_5.json")}
                        autoPlay={false}
                        loop={false}
                        style={styles.logo}
                    />
                </View>
            </PagerView>

            {/* 인디케이터 */}
            <View style={styles.pagination}>
                {[0, 1, 2, 3].map((index) => (
                    <View
                        key={index}
                        style={[styles.dot, { backgroundColor: pageIndex === index ? "#405623" : "#EEF3EB" }]}
                    />
                ))}
            </View>

            {/* 하단 텍스트 */}
            {(pageIndex === 0 || pageIndex === 1 || pageIndex === 2) && (
                <View style={styles.textContainer}>
                    <Text style={styles.hahaText1}>답변을 주신 내용을 분석하여</Text>
                    <Text style={styles.hahaText2}>식물을 추천드릴게요</Text>
                </View>
            )}

            {/* 푸터 */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>©sprout.company</Text>
            </View>
        </SafeAreaView>
    );
};

export default Initial01;