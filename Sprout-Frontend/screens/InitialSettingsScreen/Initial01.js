import React, { useState, useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, Dimensions, SafeAreaView, Alert } from "react-native";
import LottieView from "lottie-react-native";
import PagerView from "react-native-pager-view";
import { useNavigation } from "@react-navigation/native";
import styles from "../../styles/Initial01Styles"; // 스타일 파일 임포트

const { width, height } = Dimensions.get("window");

const Initial01 = () => {
    const navigation = useNavigation();
    const [pageIndex, setPageIndex] = useState(0);
    const pagerRef = useRef(null);
    const lottieRef = useRef(null); // LottieView에 대한 ref 추가

    const goToNextPage = (nextPageIndex) => {
        if (pagerRef.current) {
            pagerRef.current.setPage(nextPageIndex);
        }
        setPageIndex(nextPageIndex);

        // 5번째 페이지로 이동할 때 Lottie 애니메이션 재생
        if (nextPageIndex === 3 && lottieRef.current) {
            lottieRef.current.play();
        }
    };

    // 5번째 화면이면 로띠 애니메이션 실행 및 3초 후 AppHomeScreen으로 이동
    useEffect(() => {
        if (pageIndex === 3) {
            // 스와이프 등으로 5번째 페이지에 도달해도 로띠 애니메이션 실행
            if (lottieRef.current) {
                lottieRef.current.play();
            }
            const timer = setTimeout(() => {
                navigation.navigate("AppHomeScreen");
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [pageIndex, navigation]);

    return (
        <SafeAreaView style={styles.container}>
            {/* 상단 Home 버튼 */}
            <TouchableOpacity
                onPress={() => navigation.navigate("Home")}
                style={styles.homeButton}
            >
                <Image source={require("../../assets/back_icon2.png")} style={styles.homeIcon} />
            </TouchableOpacity>

            <PagerView
                ref={pagerRef}
                style={styles.pagerView}
                initialPage={0}
                onPageSelected={(e) => setPageIndex(e.nativeEvent.position)}
                pageMargin={10}
                orientation="horizontal"
            >
                {/* 1번째 페이지 */}
                <View key="1" style={styles.page}>
                    <Text style={styles.pageText}>식물을 어디에</Text>
                    <Text style={styles.pageText2}>두고 싶으세요?</Text>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.button1} onPress={() => goToNextPage(1)}>
                            <Image source={require("../../assets/indoorBt.png")} style={styles.buttonImage} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.button2} onPress={() => goToNextPage(1)}>
                            <Image source={require("../../assets/verandaBt.png")} style={styles.buttonImage} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.button3} onPress={() => goToNextPage(1)}>
                            <Image source={require("../../assets/outdoorBt.png")} style={styles.buttonImage} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ✅ 2번째 페이지 전체를 아래 코드로 교체 */}

                <View key="2" style={styles.page}>
                    <Text style={styles.pageText}>식물에 물을 얼마나</Text>
                    <Text style={styles.pageText2}>자주 줄 수 있나요?</Text>

                    {/* ✅ 4행 1열 버튼을 위한 새로운 컨테이너 */}
                    <View style={styles.columnContainer}>
                        {/* 버튼 1 */}
                        <View style={styles.columnCell}>
                            <TouchableOpacity style={styles.cardButton2} onPress={() => goToNextPage(2)}>
                                <Text style={styles.cardText2}>매일 물주기 (항상 흙이 젖어있도록)</Text>
                            </TouchableOpacity>
                        </View>

                        {/* 버튼 2 */}
                        <View style={styles.columnCell}>
                            <TouchableOpacity style={styles.cardButton2} onPress={() => goToNextPage(2)}>
                                <Text style={styles.cardText2}>2~3일에 한 번 물주기 (흙을 촉촉하게 유지)</Text>
                            </TouchableOpacity>
                        </View>

                        {/* 버튼 3 */}
                        <View style={styles.columnCell}>
                            <TouchableOpacity style={styles.cardButton2} onPress={() => goToNextPage(2)}>
                                <Text style={styles.cardText2}>3~5일에 한 번 물주기 (흙 표면이 말랐을 때)</Text>
                            </TouchableOpacity>
                        </View>

                        {/* 버튼 4 */}
                        <View style={styles.columnCell}>
                            <TouchableOpacity style={styles.cardButton2} onPress={() => goToNextPage(3)}>
                                <Text style={styles.cardText2}>5~7일에 한 번 물주기 (흙 대부분이 말랐을 때)</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>




                {/* ✅ 3번째 페이지 전체를 아래 코드로 교체 */}
                <View key="3" style={styles.page}>
                    <Text style={styles.pageText}>어떤 모양의 식물을</Text>
                    <Text style={styles.pageText2}>키우고 싶으세요?</Text>

                    <View style={styles.gridContainer}>
                        {/* 6개의 텍스트 버튼을 3행 2열 그리드로 배치 */}
                        <View style={styles.gridCell}>
                            <TouchableOpacity style={styles.cardButton} onPress={() => goToNextPage(3)}>
                                <Image source={require("../../assets/icon_upright.png")} style={styles.cardIcon} />
                                <Text style={styles.cardText}>직립형</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.gridCell}>
                            <TouchableOpacity style={styles.cardButton} onPress={() => goToNextPage(3)}>
                                
                                <Image source={require("../../assets/icon_shrub.png")} style={styles.cardIcon} />
                                <Text style={styles.cardText}>관목형</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.gridCell}>
                            <TouchableOpacity style={styles.cardButton} onPress={() => goToNextPage(3)}>
                            <Image source={require("../../assets/icon_vine.png")} style={styles.cardIcon} />
                            <Text style={styles.cardText}>덩굴성</Text>
                            
                            </TouchableOpacity>
                        </View>

                        <View style={styles.gridCell}>
                            <TouchableOpacity style={styles.cardButton} onPress={() => goToNextPage(3)}>
                            <Image source={require("../../assets/icon_grass.png")} style={styles.cardIcon} />
                            <Text style={styles.cardText}>풀모양</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.gridCell}>
                            <TouchableOpacity style={styles.cardButton} onPress={() => goToNextPage(3)}>
                            <Image source={require("../../assets/icon_rosette.png")} style={styles.cardIcon} />
                            <Text style={styles.cardText}>로제트형</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.gridCell}>
                            <TouchableOpacity style={styles.cardButton} onPress={() => goToNextPage(3)}>
                            <Image source={require("../../assets/icon_succulent.png")} style={styles.cardIcon} />
                            <Text style={styles.cardText}>다육형</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* 4번째 페이지 */}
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

            {/* 1, 2, 3번째 페이지에서만 표시되는 텍스트 */}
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
