import { StyleSheet } from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 12,
        flexGrow: 1,
        backgroundColor: '#12491E',
    },
    backButton: {
        position: 'absolute',
        marginTop: 45, // 버튼 위치 조정
        left: 5,
        zIndex: 1, 
    },
    backButtonImage: {
        width: 25,
        height: 25,
    },
    imageContainer: {
        alignItems: 'center', 
        marginTop: 45,
        marginBottom: 10,  // 🔽 이미지 아래 간격을 줄임

    },
    image: {
        width: wp('75%'),
        height: wp('75%'),
        borderRadius: 45,
    },
    titleContainer: {
        borderTopLeftRadius: 45, 
        borderTopRightRadius: 45, 
        borderBottomLeftRadius: 45, 
        borderBottomRightRadius: 45, 
        backgroundColor: '#235C1F',  // 배경색 추가
        padding: 10,
        marginTop: 10,
        marginBottom: 20,
        textAlign: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#FFFFFF',
    },
    detailContainer: {
        borderRadius: 45,
        backgroundColor: '#77CB4A',  // 배경색 추가
        padding: 15,
    },
    detailBox: {
        backgroundColor: '#E3F7D9',  // 박스 배경색
        borderRadius: 40,  // 각 박스의 radius
        padding: 10,
        marginBottom: 10,
        shadowColor: "#000",  // 그림자 추가
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,  // 안드로이드에서 그림자 적용
    },
    detailText: {
        color: '#235C1F',
        fontWeight: '500', 
        marginBottom: 10,
        fontSize: 19,
        textAlign: 'center',
    },
});

export default styles;
