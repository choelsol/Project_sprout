import { create } from 'zustand';

// --- 기본 설정 ---
const YOUR_EC2_PUBLIC_IP = "98.90.112.208"; // 본인의 EC2 공인 IP
const WEBSOCKET_URL = `ws://${YOUR_EC2_PUBLIC_IP}:9090/ws`;

const useIotStore = create((set, get) => ({
  // --- 상태 변수들 ---
  temperature: null,
  soilMoisture: null,
  lightLevel: null,
  isConnected: false,
  ws: null,

  // --- 웹소켓 연결 함수 ---
  connect: () => {
    // 이미 연결되어 있거나 연결 중이면 중복 실행 방지
    if (get().ws) return;

    const ws = new WebSocket(WEBSOCKET_URL);

    ws.onopen = () => {
      console.log("✅ [Zustand] 웹소켓 연결 성공");
      set({ isConnected: true, ws: ws });
    };

    ws.onmessage = (event) => {
      try {
        // 1. 서버로부터 받은 원본 메시지 로그
        console.log('📥 [Zustand] 메시지 수신:', event.data);

        const data = JSON.parse(event.data);

        // 2. 파싱된 데이터 로그
        console.log('📊 [Zustand] 파싱된 데이터:', data);
        
        // 3. 수신한 데이터로 상태 업데이트
        set({
          temperature: data.temperature,
          soilMoisture: data.soilMoisture,
          lightLevel: data.lightLevel,
        });

      } catch (e) {
        console.error("❌ [Zustand] 데이터 처리 오류:", e);
      }
    };

    ws.onerror = (e) => {
      console.error("❌ [Zustand] 웹소켓 에러", e);
    };

    ws.onclose = () => {
      console.log("❌ [Zustand] 웹소켓 연결 종료");
      // ✅ [수정] ws 상태를 먼저 null로 만든다.
      set({ isConnected: false, ws: null });

      // 3초 후에 재연결을 시도한다.
      setTimeout(() => {
        console.log("🔄 [Zustand] 웹소켓 재연결 시도...");
        get().connect();
      }, 3000);
    };
  },

  // --- 웹소켓 연결 해제 함수 ---
  disconnect: () => {
    const ws = get().ws;
    if (ws) {
      ws.close();
    }
  },
}));

// 앱 어디에서든 웹소켓 연결을 시작할 수 있도록 connect 함수를 export 합니다.
export const { connect } = useIotStore.getState();

export default useIotStore;