import 'react-native-gesture-handler';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler'; // ✅ 1. 컴포넌트 import
import { enableScreens } from 'react-native-screens';
import Navigation from './navigation/Navigation';  // 네비게이션 import
import { validateLogin, registerUser } from './constants/auth';

// setImmediate 폴리필 추가
if (typeof global.setImmediate === 'undefined') {
  global.setImmediate = (fn) => setTimeout(fn, 0);
}

enableScreens(); // 네이티브 스크린 최적화 활성화

export default function App() {
  return (
    // ✅ 2. Navigation 컴포넌트를 GestureHandlerRootView로 감싸줍니다.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Navigation />
    </GestureHandlerRootView>
  );
}