import 'react-native-gesture-handler';
import React, { useEffect } from 'react'; // ✅ useEffect 추가
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { enableScreens } from 'react-native-screens';
import Navigation from './navigation/Navigation';
import { validateLogin, registerUser } from './constants/auth';
import { connect as connectIot } from './store/iotStore'; // ✅ iotStore의 connect 함수 import

// setImmediate 폴리필 추가
if (typeof global.setImmediate === 'undefined') {
  global.setImmediate = (fn) => setTimeout(fn, 0);
}

enableScreens(); // 네이티브 스크린 최적화 활성화

export default function App() {
  // ✅ 앱이 시작될 때 웹소켓 연결을 실행합니다.
  useEffect(() => {
    connectIot();
  }, []);

  return (
    // ✅ 2. Navigation 컴포넌트를 GestureHandlerRootView로 감싸줍니다.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Navigation />
    </GestureHandlerRootView>
  );
}