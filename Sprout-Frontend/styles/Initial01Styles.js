import { StyleSheet, Dimensions, Platform } from "react-native";

// 화면 크기 가져오기
const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    homeButton: {
        position: "absolute",
        top: height * 0.06, // 화면 높이에 비례한 위치
        left: width * 0.05, // 화면 너비에 비례한 위치
        zIndex: 1,
    },
    homeIcon: {
        width: 27,
        height: 27,
        resizeMode: "contain",
    },
    pagerView: {
        width: width - 1,
        height: height * 0.65,
        marginTop: height * 0.08,
        alignSelf: "center",
    },
    page: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 0,
        marginTop: Platform.OS === 'ios' ? height * 0.01 : height * 0.02,
        bottom: 10,
        height: height * 0.8,
    },
    pageText: {
        color: '#405623',
        fontSize: 35,
        fontWeight: "medium",
        position: "absolute",
        top: Platform.OS === 'ios' ? height * -0.014 : height * 0.002,
        left: width * 0.07,
        zIndex: 2,
    },
    pageText2: {
        color: '#405623',
        fontSize: 35,
        fontWeight: "medium",
        position: "absolute",
        top: Platform.OS === 'ios' ? height * 0.04 : height * 0.053,
        left: width * 0.07,
        zIndex: 2,
    },
    pageText3: {
        color: '#405623',
        fontSize: 20,
        fontWeight: "medium",
        position: "absolute",
        top: height * 0.107,
        left: width * 0.07,
        zIndex: 2,
    },

     // ✅ 버튼들을 감싸는 컨테이너 (변경 없음)
    buttonContainer2: {
        flexDirection: 'row',       // 버튼들을 가로 방향으로 정렬
        flexWrap: 'wrap',           // 컨테이너 너비를 넘어가면 다음 줄로 자동 줄바꿈
        justifyContent: 'space-around', // 버튼들 사이에 균등한 여백을 생성
        alignItems: 'center',       // 버튼들을 세로 중앙에 위치
        paddingHorizontal: 10,      // 좌우 내부 여백
        bottom: 200
    },

    // ✅ 6개 버튼 각각에 적용할 스타일
    gridButton: {
        // ✅ 변경된 부분: 한 줄에 2개씩 배치되도록 너비를 50%에 가깝게 수정
        width: '45%',               
        alignItems: 'center',       // 버튼 내부 컨텐츠 중앙 정렬
        marginBottom: 10,           // 각 버튼의 하단 여백 (행 간의 간격)
    },
    
    // ✅ 버튼 안의 이미지 스타일 (변경 없음)
    buttonImage: {
        width: 80,
        height: 80,
        resizeMode: 'contain',
    },
    button1: {
        justifyContent: "center",
        alignItems: "center",
        position: 'absolute',
        marginBottom: height * 0.05,
        width: width * 0.92,
        height: height * 0.19,
        top: Platform.OS === 'ios' ? height * -0.25 : height * -0.17,
    },
    button2: {
        justifyContent: "center",
        alignItems: "center",
        position: 'absolute',
        width: width * 0.92,
        height: height * 0.19,
        bottom: Platform.OS === 'ios' ? height * -0.08 : height * -0.16,
    },
    button3: {
        justifyContent: "center",
        alignItems: "center",
        position: 'absolute',
        width: width * 0.92,
        height: height * 0.19,
        bottom: Platform.OS === 'ios' ? height * -0.22 : height * -0.30,
    },

    buttonContainer: {
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        marginTop: Platform.OS === 'ios' ? height * -0.05 : height * -0.2,
    },
    button3_1: {
        justifyContent: "center",
        alignItems: "center",
        position: 'absolute',
        width: width * 0.92,
        height: height * 0.19,
        bottom: Platform.OS === 'ios' ? height * -0.001 : height * -0.30,
    },
    button3_2: {
        justifyContent: "center",
        alignItems: "center",
        position: 'absolute',
        width: width * 0.92,
        height: height * 0.19,
        bottom: Platform.OS === 'ios' ? height * -0.1 : height * -0.4,
    },
    button3_3: {
        justifyContent: "center",
        alignItems: "center",
        position: 'absolute',
        width: width * 0.92,
        height: height * 0.19,
        bottom: Platform.OS === 'ios' ? height * -0.2 : height * -0.5,
    },
    
    buttonImage: {
        width: "100%",
        height: "100%",
        resizeMode: "contain",
    },
    pagination: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: height * 0.003,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginHorizontal: 5,
    },
    // 컨테이너 스타일 수정
    bottomButtonContainer: {
        flexDirection: "row",
        justifyContent: "flex-start", // 버튼을 왼쪽에 정렬
        alignItems: "center", // 수직 중앙 정렬
        marginTop: 1, // 필요 시 위쪽 여백 조정
    },
    skipButton: {
        alignSelf: "center",
        marginTop: height * 0.0000001,
        height: 100,
        paddingHorizontal: 30,
        paddingVertical: 12,
        justifyContent: "center",
        alignItems: "center",
    },
    skipIcon: {
        width: width * 0.4,
        height: height * 0.23,
        resizeMode: "contain",
    },

    // agreeButton 스타일
    agreeButton: {
        alignSelf: "center",
        left: 60,
        marginTop: height * 0.0000001,
        marginLeft: -51.5,
        height: 100,
        paddingHorizontal: 30,
        paddingVertical: 12,
        justifyContent: "center",
        alignItems: "center",

    },
    agreeIcon: {
        width: width * 0.4,
        height: height * 0.23,
        resizeMode: "contain",
    },

    ///////안내 문구////////
    textContainer: {
        position: "absolute",
        bottom: 100, // 인디케이터 위쪽 여백 조절
        alignSelf: "center",
        alignItems: "center", // 가운데 정렬
    },
    hahaText1: {
        fontSize: 18,
        color: "#405623",
    },
    hahaText2: {
        fontSize: 18,
        color: "#405623",
    },
    ////////////////////////

    ImageAlarm: {
        width: Platform.OS === 'ios' ? 250 : 310,
        height: Platform.OS === 'ios' ? 500 : 600,
        top: Platform.OS === 'ios' ? -19 : 17,
        left: Platform.OS === 'ios' ? -2 : 0,
        bottom: Platform.OS === 'ios' ? 0 : 0,
        justifyContent: "center",
        alignItems: "center",
        resizeMode: "contain",
    },
    logo: {
        position: "absolute",
        width: 1500,
        height: 300,
        top: Platform.OS === 'ios' ? -5 : 90,
    },
    
    footer: {
        position: "absolute",
        bottom: height * 0.02,
        left: 0,
        right: 0,
        alignItems: "center",
    },
    footerText: {
        fontSize: 13,
        color: "#CCCCCC",
    },
});

export default styles;
