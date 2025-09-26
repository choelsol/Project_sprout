import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F1F1F1',
    paddingTop: 70,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  welcomeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#32720F',
    marginBottom: 20, // 환영 메시지와 알림 칸 간격을 더 멀게

    marginLeft: 10,
  },
  infoBox: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 10,
    marginTop: 50,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  infoHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    marginTop: 10,
  },
  notificationBox: {
    marginBottom: -15,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  infoContainer: {
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    height: 40,
    flex: 1,
    borderColor: '#CCC',
    borderWidth: 1,
    borderRadius: 5,
    paddingLeft: 10,
    backgroundColor: 'white',
  },
  editButton: {
    height: 30,
    backgroundColor: '#32720F',
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginLeft: 10,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
  },
  notificationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notificationButton: {
    width: 60,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    padding: 5,
    position: 'relative',
  },
  notificationCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'white',
    position: 'absolute',
    top: 5,
    left: 5,
  },
  logoutDeleteContainer: {
    marginTop: -30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutDeleteText: {
    fontSize: 14,
    color: '#A8A8A8',
    textDecorationLine: 'underline',
    marginHorizontal: 20,
  },
  deleteText: {
    fontSize: 14,
    color: 'red',
    textDecorationLine: 'underline',
    marginHorizontal: 20,
  },
  separator: {
    fontSize: 20,
    color: '#A8A8A8',
    marginHorizontal: 10,
  },
  logo: {
    position: 'absolute',
    width: 95,
    height: 70,
    bottom: 60,  // 화면 하단에서 20px 위로 내려옴
    alignSelf: 'center', // 가운데 정렬
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginTop: 40,
  },
});

export default styles;