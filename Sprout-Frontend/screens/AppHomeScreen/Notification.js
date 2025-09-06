import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert, ScrollView } from 'react-native';

const NotificationPage = ({ navigation }) => {
  const [notifications, setNotifications] = useState([
    { id: 1, title: '온도 알림', content: '온도가 너무 높습니다. 식물을 시원한 곳으로 옮겨주세요.', time: '2025-03-12 10:30', read: false },
    { id: 2, title: '습도 알림', content: '습도가 너무 낮습니다. 물을 주어야 합니다.', time: '2025-03-12 11:00', read: false },
    { id: 3, title: 'LED 상태 알림', content: 'LED가 꺼졌습니다.', time: '2025-03-12 12:15', read: true },
    { id: 4, title: '조도 알림', content: '조도가 너무 낮습니다. LED를 켜주세요', time: '2025-03-12 13:30', read: false },
    { id: 5, title: '기타 알림', content: '기타 시스템 오류 발생.', time: '2025-03-12 14:00', read: false },
    { id: 6, title: '습도 알림', content: '습도가 너무 높습니다 물을 그만주셔도 돼요.', time: '2025-03-12 16:00', read: true },    { id: 8, title: '조도 알림', content: '조도가 너무 높습니다. LED를 키실 필요가 없어요.', time: '2025-03-12 18:15', read: false },
    { id: 7, title: '기타 알림', content: '기타 시스템 오류 발생. 기기 확인이 필요합니다,', time: '2025-03-12 19:00', read: false },
  ]);

  const handleBackPress = () => navigation.goBack();

  const handleDeleteNotification = (id) => {
    setNotifications(notifications.filter(notification => notification.id !== id));
    Alert.alert('알림 삭제', '알림이 삭제되었습니다.');
  };

  const handleReadNotification = (id) => {
    setNotifications(
      notifications.map(notification => 
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  return (
    <View style={styles.container}>
      {/* 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress}>
          <Image
            source={require('../../assets/back_icon2.png')} // back_icon2.png 경로
            style={styles.backButton}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>알림</Text>
      </View>

      {/* 알림 목록을 ScrollView로 감싸서 스크롤 가능하게 만듦 */}
      <ScrollView contentContainerStyle={styles.notificationsContainer}>
        {notifications.map(notification => (
          <View
            key={notification.id}
            style={[
              styles.notificationCard,
              { backgroundColor: notification.read ? '#F1F1F1' : '#E3F2E1' }, // 읽음/안읽음 색상 구분
            ]}
          >
            <View>
              <Text style={styles.notificationTitle}>{notification.title}</Text>
              <Text style={styles.notificationContent}>{notification.content}</Text>
              <Text style={styles.notificationTime}>{notification.time}</Text>
            </View>

            <View style={styles.notificationActions}>
              <TouchableOpacity 
                style={styles.readButton}
                onPress={() => handleReadNotification(notification.id)}
              >
                <Text style={styles.buttonText}>읽음</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.deleteButton}
                onPress={() => handleDeleteNotification(notification.id)}
              >
                <Text style={styles.buttonText}>삭제</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

    </View>
  );
};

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
  notificationsContainer: {
    paddingTop: 10,
    paddingBottom: 20, // ScrollView 끝에서 여백 추가
  },
  notificationCard: {
    backgroundColor: '#F1F1F1',
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'visible', // 이 스타일로 그림자가 잘리지 않게 설정
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#32720F',
  },
  notificationContent: {
    fontSize: 14,
    color: '#333',
    marginTop: 5,
  },
  notificationTime: {
    fontSize: 12,
    color: '#888',
    marginTop: 10,
  },
  notificationActions: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  readButton: {
    backgroundColor: '#32720F',
    padding: 5,
    borderRadius: 5,
    marginBottom: 5,
  },
  deleteButton: {
    backgroundColor: '#a8a8a8',
    padding: 5,
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
  },
});

export default NotificationPage;