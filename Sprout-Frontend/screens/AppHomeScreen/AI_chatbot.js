// import React, { useState, useRef } from 'react';
// import {
//   SafeAreaView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   FlatList,
//   TextInput,
//   KeyboardAvoidingView,
//   Platform,
// } from 'react-native';

// // 🔹 EC2 Flask 서버 URL
// const SERVER_URL = "http://54.224.76.10:5000/chat"; 

// export default function ChatbotScreen({ navigation }) {
//   const [messages, setMessages] = useState([
//     {
//       id: 1,
//       sender: 'bot',
//       text: '안녕하세요! 저는 식물 키우기를 도와주는 챗봇입니다 🌱\n어떤 식물이 궁금하신가요?',
//     },
//   ]);
//   const [userInput, setUserInput] = useState('');
//   const flatListRef = useRef();

//   const menuOptions = [
//     { id: '1', label: '🌿 관엽식물' },
//     { id: '2', label: '🌸 꽃식물' },
//     { id: '3', label: '🌵 다육식물' },
//     { id: '4', label: '🍀 기타 식물' },
//   ];

//   const handleSend = async (text) => {
//     if (!text.trim()) return;

//     const newMessage = { id: Date.now(), sender: 'user', text };
//     setMessages((prev) => [...prev, newMessage]);
//     setUserInput('');

//     try {
//       const response = await fetch(SERVER_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ message: text }),
//       });
//       const data = await response.json();

//       setMessages((prev) => [
//         ...prev,
//         { id: Date.now() + 1, sender: 'bot', text: data.reply },
//       ]);
//     } catch (err) {
//       console.error(err);
//       setMessages((prev) => [
//         ...prev,
//         {
//           id: Date.now() + 1,
//           sender: 'bot',
//           text: '서버와 연결할 수 없습니다 😢',
//         },
//       ]);
//     }
//   };

//   const handleMenuSelect = (label) => handleSend(label);

//   const renderMessage = ({ item }) => {
//     const isUser = item.sender === 'user';
//     const isFirstBotMessage = item.id === 1;

//     return (
//       <View style={{ marginBottom: 20 }}>
//         {/* 메시지 말풍선 */}
//         <View
//           style={[
//             styles.messageRow,
//             { justifyContent: isUser ? 'flex-end' : 'flex-start' },
//           ]}
//         >
//           {!isUser && <View style={[styles.circle, styles.botCircle]} />}
//           <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
//               <Text
//                 style={{
//                   color: isUser ? '#000' : '#fff',
//                   fontSize: 16,      
//                   fontWeight: isUser ? '400' : '500',
//                   lineHeight: 26,
//                 }}
//               >
//                 {item.text}
//               </Text>
//           </View>
//           {isUser && <View style={[styles.circle, styles.userCircle]} />}
//         </View>

//         {/* 첫 챗봇 메시지 아래, 말풍선 밖 버튼 */}
//         {!isUser && isFirstBotMessage && (
//           <View style={styles.menuWrapperVertical}>
//             {menuOptions.map((menu) => (
//               <TouchableOpacity
//                 key={menu.id}
//                 style={styles.menuButtonVertical}
//                 onPress={() => handleMenuSelect(menu.label)}
//               >
//                 <Text style={styles.menuTextVertical}>{menu.label}</Text>
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* 상단바 */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation && navigation.goBack()}>
//           <Text style={styles.backArrow}>←</Text>
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>식물 챗봇</Text>
//       </View>

//       {/* 채팅 영역 */}
//       <FlatList
//         ref={flatListRef}
//         data={messages}
//         keyExtractor={(item) => item.id.toString()}
//         renderItem={renderMessage}
//         contentContainerStyle={styles.chatArea}
//         onContentSizeChange={() =>
//           flatListRef.current?.scrollToEnd({ animated: true })
//         }
//       />

//       {/* 메시지 입력창 */}
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//       >
//         <View style={styles.inputContainer}>
//           <TextInput
//             value={userInput}
//             onChangeText={setUserInput}
//             placeholder="메시지를 입력하세요..."
//             placeholderTextColor="#ccc"
//             style={styles.input}
//           />
//           <TouchableOpacity
//             onPress={() => handleSend(userInput)}
//             style={styles.sendButton}
//           >
//             <Text style={styles.sendText}>전송</Text>
//           </TouchableOpacity>
//         </View>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// }

import React, { useState, useRef, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
// ✨ 1. 제스처 핸들러 관련 import 추가
import { GestureDetector, Gesture, Directions } from 'react-native-gesture-handler';

// 🔹 EC2 Flask 서버 URL
const SERVER_URL = "http://54.224.76.10:5000/chat"; 

// ✨ 2. props로 showTabBar를 받도록 수정
export default function AI_chatbotScreen({ navigation }) {
  // 디버깅: 컴포넌트 마운트 시
  useEffect(() => {
    console.log('[AI_chatbot] 마운트됨');
    return () => {
      console.log('[AI_chatbot] 언마운트됨');
    };
  }, []);

  // 포커스 시 탭바 숨기기, 포커스 해제 시 보이기 (AppHomeScreen과 연동)
  useFocusEffect(
    React.useCallback(() => {
      navigation.getParent()?.setParams({ tabBarVisible: false });
      console.log('[AI_chatbot] useFocusEffect: 탭바 숨김 (setParams)');
      return () => {
        navigation.getParent()?.setParams({ tabBarVisible: true });
        console.log('[AI_chatbot] useFocusEffect cleanup: 탭바 표시 (setParams)');
      };
    }, [navigation])
  );
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: '안녕하세요! 저는 식물 키우기를 도와주는 챗봇입니다 🌱\n어떤 식물이 궁금하신가요?',
    },
  ]);
  const [userInput, setUserInput] = useState('');
  const flatListRef = useRef();

  // ✨ 3. 위로 스와이프하는 제스처 정의
  const flingUp = Gesture.Fling()
    .direction(Directions.UP)
    .onEnd(() => {
      console.log('[AI_chatbot] 👆 위로 스와이프 감지! 탭바 표시 (setParams)');
      navigation.getParent()?.setParams({ tabBarVisible: true });
    });

  const menuOptions = [
    { id: '1', label: '🌿 관엽식물' },
    { id: '2', label: '🌸 꽃식물' },
    { id: '3', label: '🌵 다육식물' },
    { id: '4', label: '🍀 기타 식물' },
  ];

  const handleSend = async (text) => {
    console.log('[AI_chatbot] handleSend 호출, 입력값:', text);
    if (!text.trim()) return;

    const newMessage = { id: Date.now(), sender: 'user', text };
    setMessages((prev) => [...prev, newMessage]);
    setUserInput('');

    try {
      const response = await fetch(SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();
      console.log('[AI_chatbot] 서버 응답:', data);

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: data.reply },
      ]);
    } catch (err) {
      console.error('[AI_chatbot] 서버 통신 오류:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: '서버와 연결할 수 없습니다 😢',
        },
      ]);
    }
  };

  const handleMenuSelect = (label) => {
    console.log('[AI_chatbot] 메뉴 버튼 선택:', label);
    handleSend(label);
  };

  const renderMessage = ({ item }) => {
    const isUser = item.sender === 'user';
    const isFirstBotMessage = item.id === 1;

    return (
      <View style={{ marginBottom: 20 }}>
        {/* 메시지 말풍선 */}
        <View
          style={[
            styles.messageRow,
            { justifyContent: isUser ? 'flex-end' : 'flex-start' },
          ]}
        >
          {!isUser && <View style={[styles.circle, styles.botCircle]} />}
          <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
              <Text
                style={{
                  color: isUser ? '#000' : '#fff',
                  fontSize: 16,            
                  fontWeight: isUser ? '400' : '500',
                  lineHeight: 26,
                }}
              >
                {item.text}
              </Text>
          </View>
          {isUser && <View style={[styles.circle, styles.userCircle]} />}
        </View>

        {/* 첫 챗봇 메시지 아래, 말풍선 밖 버튼 */}
        {!isUser && isFirstBotMessage && (
          <View style={styles.menuWrapperVertical}>
            {menuOptions.map((menu) => (
              <TouchableOpacity
                key={menu.id}
                style={styles.menuButtonVertical}
                onPress={() => handleMenuSelect(menu.label)}
              >
                <Text style={styles.menuTextVertical}>{menu.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    // ✨ 4. 화면 전체를 GestureDetector로 감싸서 제스처를 감지
    <GestureDetector gesture={flingUp}>
      <SafeAreaView style={styles.container}>
        {/* 상단바 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation && navigation.goBack()}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>식물 챗봇</Text>
        </View>

        {/* 채팅 영역 */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMessage}
          contentContainerStyle={styles.chatArea}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />

        {/* 메시지 입력창 */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.inputContainer}>
            <TextInput
              value={userInput}
              onChangeText={setUserInput}
              placeholder="메시지를 입력하세요..."
              placeholderTextColor="#ccc"
              style={styles.input}
            />
            <TouchableOpacity
              onPress={() => handleSend(userInput)}
              style={styles.sendButton}
            >
              <Text style={styles.sendText}>전송</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#405623',
    height: 60,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  backArrow: { fontSize: 22, color: '#fff' },
  headerTitle: { fontSize: 20, fontWeight: '500', color: '#fff', marginLeft: 12 },
  chatArea: { padding: 16, flexGrow: 1 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end' },
  circle: { width: 36, height: 36, borderRadius: 18 },
  botCircle: { backgroundColor: '#6E8B4C', marginRight: 8 },
  userCircle: { backgroundColor: '#A2BF77', marginLeft: 8 },
  bubble: {
    maxWidth: '65%',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
  },
  botBubble: { backgroundColor: '#405623', marginLeft: 4 },
  userBubble: { backgroundColor: '#E4F0D7', marginRight: 4 },

  // 메뉴 버튼 세로 배치, 말풍선 오른쪽 끝보다 살짝 왼쪽
  menuWrapperVertical: {
    marginTop: 6,
    alignSelf: 'flex-end',
    flexDirection: 'column',
    marginRight: 80, // 오른쪽에서 살짝 들어오기
  },
  menuButtonVertical: {
    backgroundColor: 'rgba(64, 86, 35, 0.7)', // 말풍선 색과 유사하지만 살짝 투명
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginVertical: 4,
    minWidth: 100,
    alignItems: 'center',
  },
  menuTextVertical: { color: '#fff', fontWeight: '500', fontSize: 14 },

  inputContainer: {
    flexDirection: 'row',
    backgroundColor: '#F7F9F4',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 22,
    borderTopWidth: 0.5,
    borderTopColor: '#E0E0E0',
  },
  input: {
    flex: 1, 
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 18,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 0.5,
    borderColor: '#E0E0E0',
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: '#405623',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 25,
  },
  sendText: { color: '#fff', fontWeight: '400', fontSize: 15 },
});
