// #include <HTTPClient.h>
// #include <Wire.h>
// #include <Adafruit_GFX.h>
// #include <Adafruit_ST7735.h>
// #include <Adafruit_NeoPixel.h>
// #include <DHT.h>
// #include <WebServer.h> // ESP32 웹 서버 라이브러리
// #include <WiFi.h>
// #include <ArduinoJson.h>

// // 테스트 Wi-Fi 설정D_PIN
// // const char* ssid     = "mini";
// // const char* password = "20010125";

// // SoftAP 모드 설정
// const char* ap_ssid = "ESP32_Setup";

// const char* ec2_serverUrl = "http://3.219.84.242:9090/";
// // const char* serverUrl = "http://192.168.0.236:8090/api/notify";
// // const char* ledUrl    = "http://192.168.0.236:8090/api/led/status";


// // 사용자가 앱에서 보낸 SSID, PW를 저장할 변수
// String inputSSID = "";
// String inputPassword = "";

// // 핀 설정
// #define SOIL_PIN    34
// #define DHTPIN      15
// #define DHTTYPE     DHT22
// #define LIGHT_PIN   35 //Brightness(lux)
// #define LED_PIN     16 //led on/off
// #define NUM_PIXELS  12
// #define TFT_CS      5
// #define TFT_DC      2
// #define TFT_RST     4

// DHT dht(DHTPIN, DHTTYPE);
// Adafruit_ST7735 tft = Adafruit_ST7735(TFT_CS, TFT_DC, TFT_RST);
// Adafruit_NeoPixel strip(NUM_PIXELS, LED_PIN, NEO_GRB + NEO_KHZ800);
// WebServer server(8090);  // 웹 서버 인스턴스 생성

// float temp, hum;
// int soil, light;

// // HTML 페이지 (간단한 폼)
// const char* htmlPage = R"rawliteral(
// <!DOCTYPE html>
// <html>
//   <body>
//     <h1>ESP32 WiFi 설정</h1>
//     <form action="/wifi" method="post">
//       SSID: <input type="text" name="ssid"><br>
//       Password: <input type="text" name="password"><br>
//       <input type="submit" value="Submit">
//     </form>
//   </body>
// </html>
// )rawliteral";



// void handleRoot() {
//   server.send(200, "text/html", htmlPage);
// }

// // Wi-Fi 정보 수신 핸들러
// void handleWiFiConfig() {
//   if (server.hasArg("ssid") && server.hasArg("password")) {
//     inputSSID = server.arg("ssid");
//     inputPassword = server.arg("password");

//     server.send(200, "text/plain", "WiFi 정보 수신 완료. 연결 시도 중...");

//     Serial.println("🔐 받은 SSID: " + inputSSID);
//     Serial.println("🔐 받은 PW  : " + inputPassword);

//     connectToWiFi(inputSSID.c_str(), inputPassword.c_str());
//   } else {
//     server.send(400, "text/plain", "요청 오류");
//   }
// }

// // Wi-Fi 연결 함수
// void connectToWiFi(const char* ssid, const char* password) {
//   WiFi.softAPdisconnect(true);  // SoftAP 종료
//   delay(1000);

//   WiFi.begin(ssid, password);

//   Serial.println("📡 WiFi 연결 시도 중...");
//   int maxAttempts = 20;
//   while (WiFi.status() != WL_CONNECTED && maxAttempts-- > 0) {
//     delay(500);
//     Serial.print(".");
//   }

//   if (WiFi.status() == WL_CONNECTED) {
//     Serial.println("\n✅ 연결 성공!");
//     Serial.print("IP 주소: ");
//     Serial.println(WiFi.localIP());
//   } else {
//     Serial.println("\n❌ 연결 실패");
//   }
// }

// // 센서 데이터 요청 핸들러
// void handleSensorRequest() {
//   StaticJsonDocument<200> doc;

//   doc["temp"] = temp;
//   doc["hum"] = hum;
//   doc["soil"] = soil;
//   doc["light"] = light;

//   String json;
//   serializeJson(doc, json);

//   server.send(200, "application/json", json);
// }

// // 행복한 얼굴 그리기 함수
// void drawHappyFace() {
//   tft.fillScreen(ST77XX_YELLOW);
//   tft.fillCircle(40, 60, 5, ST77XX_BLACK);
//   tft.fillCircle(88, 60, 5, ST77XX_BLACK);
//   tft.fillRect(48, 95, 32, 8, ST77XX_BLACK);
//   tft.fillCircle(48, 95, 4, ST77XX_BLACK);
//   tft.fillCircle(80, 95, 4, ST77XX_BLACK);
// }

// // 슬픈 얼굴 그리기 함수
// void drawSadFace() {
//   tft.fillScreen(ST77XX_YELLOW);
//   tft.fillCircle(40, 60, 5, ST77XX_BLACK);
//   tft.fillCircle(88, 60, 5, ST77XX_BLACK);
//   tft.drawLine(48, 110, 64, 100, ST77XX_BLACK);
//   tft.drawLine(64, 100, 80, 110, ST77XX_BLACK);
// }

//   // 모든 LED 끄는 함수 정의
// void clearStrip() {
//   for (int i = 0; i < 12; i++) {
//     strip.setPixelColor(i, strip.Color(0, 0, 0));
//   }
// }

// // 초기 설정
// void setup() {
//   Serial.begin(115200);
//   dht.begin();
//   strip.begin(); strip.show();
//   tft.initR(INITR_BLACKTAB);
//   tft.setRotation(3);
//   tft.fillScreen(ST77XX_BLACK);

//   // SoftAP 시작
//   const char* ap_ssid = "ESP32_Setup";
 
//   WiFi.softAP(ap_ssid);
//   IPAddress IP = WiFi.softAPIP();
//   Serial.print("🔧 SoftAP 시작됨, IP 주소: ");
//   Serial.println(IP);

//   // 서버 엔드포인트 등록
//   server.on("/", HTTP_GET, handleRoot);               // (선택) 테스트용 웹페이지
//   server.on("/wifi", HTTP_POST, handleWiFiConfig);    // 앱에서 Wi-Fi 정보 전송
//   server.on("/api/sensor", handleSensorRequest);      // 센서 데이터 요청

//   // LED OFF 핸들러
//   server.on("/api/led/off", []() {
//     clearStrip();
//     strip.show();
//     server.send(200, "text/plain", "LED is OFF");
//     Serial.println("LED OFF command received");
//   });

// // ON1 핸들러
// server.on("/api/led/on1", []() {
//   clearStrip();
//   strip.setPixelColor(0, strip.Color(255, 30, 50));
//   strip.setPixelColor(1, strip.Color(255, 30, 50));
//   strip.setPixelColor(2, strip.Color(255, 30, 50));
//   strip.setPixelColor(3, strip.Color(255, 30, 50));
//   strip.show();
//   server.send(200, "text/plain", "LED ON1");
//   Serial.println("LED ON1 command received");
// });

// // ON2 핸들러
// server.on("/api/led/on2", []() {
//   clearStrip();
//   strip.setPixelColor(0, strip.Color(255, 30, 50));
//   strip.setPixelColor(1, strip.Color(255, 30, 50));
//   strip.setPixelColor(2, strip.Color(255, 30, 50));
//   strip.setPixelColor(3, strip.Color(255, 30, 50));
//   strip.setPixelColor(4, strip.Color(225, 30, 50));
//   strip.setPixelColor(5, strip.Color(225, 30, 50));
//   strip.setPixelColor(6, strip.Color(255, 30, 50));
//   strip.setPixelColor(7, strip.Color(255, 30, 50));
//   strip.show();
//   server.send(200, "text/plain", "LED ON2");
//   Serial.println("LED ON2 command received");
// });

// // ON3 핸들러
// server.on("/api/led/on3", []() {
//   clearStrip();
//   strip.setPixelColor(0, strip.Color(255, 30, 50));
//   strip.setPixelColor(1, strip.Color(255, 30, 50));
//   strip.setPixelColor(2, strip.Color(255, 30, 50));
//   strip.setPixelColor(3, strip.Color(255, 30, 50));
//   strip.setPixelColor(4, strip.Color(225, 30, 50));
//   strip.setPixelColor(5, strip.Color(225, 30, 50));
//   strip.setPixelColor(6, strip.Color(255, 30, 50));
//   strip.setPixelColor(7, strip.Color(255, 30, 50));
//   strip.setPixelColor(8, strip.Color(255, 30, 50));
//   strip.setPixelColor(9, strip.Color(255, 30, 50));
//   strip.setPixelColor(10, strip.Color(255, 30, 50));
//   strip.setPixelColor(11, strip.Color(255, 30, 50));
//   strip.show();
//   server.send(200, "text/plain", "LED ON3");
//   Serial.println("LED ON3 command received");
// });


//   server.begin();  // 서버 시작
// }

// void loop() {
//   server.handleClient();  // 클라이언트 요청 처리

//   static unsigned long lastTime = 0;
//   unsigned long currentMillis = millis();

//   if (currentMillis - lastTime < 5000) {  // 2초 주기로 센서 읽기 및 HTTP 요청
//     return;
//   }
//   lastTime = currentMillis;

//   temp  = dht.readTemperature();
//   hum   = dht.readHumidity();
//   soil  = analogRead(SOIL_PIN);
//   light = analogRead(LIGHT_PIN);

//   Serial.printf("Temp: %.1f C, Hum: %.1f %%, Soil: %d, Light: %d\n", temp, hum, soil, light);

//   bool healthy = (temp > 18 && temp < 30) && (hum > 30 && hum < 70) && (soil > 300 && soil < 3000);
//   if (healthy) drawHappyFace();
//   else         drawSadFace();

//     // 데이터 전송 로직 시작
//     // 와이파이가 인터넷에 연결된 상태인지 확인
//     if (WiFi.status() == WL_CONNECTED) {
      
//       // 1. HTTP 클라이언트 객체 생성
//       HTTPClient http;
//       http.begin(ec2_serverUrl);
//       http.addHeader("Content-Type", "application/json");

//       // 2. 보낼 데이터를 JSON으로 만들기
//       StaticJsonDocument<200> doc;
//       doc["temperature"] = temp;
//       doc["humidity"] = hum;
//       doc["soilMoisture"] = soil;
//       doc["lightLevel"] = light;
//       // doc["deviceId"] = "ESP32_LivingRoom"; // 여러 기기를 운영할 경우 식별자 추가

//       String jsonPayload;
//       serializeJson(doc, jsonPayload);

//       // 3. POST 요청으로 JSON 데이터 전송
//       Serial.println("서버로 데이터 전송 시도...");
//       int httpCode = http.POST(jsonPayload);

//       // 4. 서버 응답 확인
//       if (httpCode > 0) {
//         String response = http.getString();
//         Serial.printf("HTTP 응답 코드: %d\n", httpCode);
//         Serial.println("응답 내용: " + response);
//       } else {
//         Serial.printf("HTTP 요청 실패, 오류: %s\n", http.errorToString(httpCode).c_str());
//       }

//       // 5. 연결 종료
//       http.end();
//     } else {
//       Serial.println("와이파이 연결 안됨. 데이터 전송 건너뜀.");
//     }
//     // 데이터 전송 로직 끝
//   }

#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7735.h>
#include <Adafruit_NeoPixel.h>
#include <DHT.h>
#include <WebServer.h> // ESP32 웹 서버 라이브러리
#include <WiFi.h>
#include <ArduinoJson.h>

// SoftAP 모드 설정
const char* ap_ssid = "ESP32_Setup";

// AWS EC2 서버 주소
const char* ec2_serverUrl = "http://3.219.84.242:9090/api/sensor"; 
// 기기를 식별하기 위한 고유 ID
const char* deviceId = "living_room_pot_1";

// 사용자가 앱에서 보낸 SSID, PW를 저장할 변수
String inputSSID = "";
String inputPassword = "";

// 핀 설정
#define SOIL_PIN    34
#define DHTPIN      15
#define DHTTYPE     DHT22
#define LIGHT_PIN   35 //Brightness(lux)
#define LED_PIN     16 //led on/off
#define NUM_PIXELS  12
#define TFT_CS      5
#define TFT_DC      2
#define TFT_RST     4

DHT dht(DHTPIN, DHTTYPE);
Adafruit_ST7735 tft = Adafruit_ST7735(TFT_CS, TFT_DC, TFT_RST);
Adafruit_NeoPixel strip(NUM_PIXELS, LED_PIN, NEO_GRB + NEO_KHZ800);
WebServer server(8090);  // 웹 서버 인스턴스 생성

// 센서 값을 저장할 전역 변수
float temp, hum;
int soil, light;

// Wi-Fi 설정 웹 페이지 HTML
const char* htmlPage = R"rawliteral(
<!DOCTYPE html>
<html>
  <body>
    <h1>ESP32 WiFi 설정</h1>
    <form action="/wifi" method="post">
      SSID: <input type="text" name="ssid"><br>
      Password: <input type="text" name="password"><br>
      <input type="submit" value="Submit">
    </form>
  </body>
</html>
)rawliteral";


// 루트 경로 핸들러
void handleRoot() {
  server.send(200, "text/html", htmlPage);
}

// Wi-Fi 정보 수신 핸들러
void handleWiFiConfig() {
  if (server.hasArg("ssid") && server.hasArg("password")) {
    inputSSID = server.arg("ssid");
    inputPassword = server.arg("password");

    server.send(200, "text/plain", "WiFi 정보 수신 완료. 연결 시도 중...");

    Serial.println("🔐 받은 SSID: " + inputSSID);
    Serial.println("🔐 받은 PW  : " + inputPassword);

    connectToWiFi(inputSSID.c_str(), inputPassword.c_str());
  } else {
    server.send(400, "text/plain", "요청 오류");
  }
}

// Wi-Fi 연결 실패 시 SoftAP를 재시작하여 복구.
void connectToWiFi(const char* ssid, const char* password) {
  WiFi.softAPdisconnect(true);  // SoftAP 종료
  delay(1000);

  WiFi.begin(ssid, password);

  Serial.println("📡 WiFi 연결 시도 중...");
  int maxAttempts = 20; // 약 10초간 시도
  while (WiFi.status() != WL_CONNECTED && maxAttempts-- > 0) {
    delay(500);
    Serial.print(".");
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ 연결 성공!");
    Serial.print("IP 주소: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ 연결 실패. 설정 모드로 돌아갑니다.");
    WiFi.disconnect(true); // 진행 중이던 연결 시도 완전 종료
    
    // 다시 SoftAP 모드를 시작하여 사용자가 재시도할 수 있도록 함
    WiFi.softAP(ap_ssid);
    IPAddress IP = WiFi.softAPIP();
    Serial.print("🔧 SoftAP 재시작됨, IP 주소: ");
    Serial.println(IP);
  }
}


// 로컬 네트워크에서 센서 데이터 요청 시 응답하는 핸들러
void handleSensorRequest() {
  StaticJsonDocument<200> doc;

  doc["temp"] = temp;
  doc["hum"] = hum;
  doc["soil"] = soil;
  doc["light"] = light;

  String json;
  serializeJson(doc, json);

  server.send(200, "application/json", json);
}

// 행복한 얼굴 그리기 함수
void drawHappyFace() {
  tft.fillScreen(ST77XX_YELLOW);
  tft.fillCircle(40, 60, 5, ST77XX_BLACK);
  tft.fillCircle(88, 60, 5, ST77XX_BLACK);
  tft.fillRect(48, 95, 32, 8, ST77XX_BLACK);
  tft.fillCircle(48, 95, 4, ST77XX_BLACK);
  tft.fillCircle(80, 95, 4, ST77XX_BLACK);
}

// 슬픈 얼굴 그리기 함수
void drawSadFace() {
  tft.fillScreen(ST77XX_YELLOW);
  tft.fillCircle(40, 60, 5, ST77XX_BLACK);
  tft.fillCircle(88, 60, 5, ST77XX_BLACK);
  tft.drawLine(48, 110, 64, 100, ST77XX_BLACK);
  tft.drawLine(64, 100, 80, 110, ST77XX_BLACK);
}

// 모든 LED 끄는 함수 정의
void clearStrip() {
  for (int i = 0; i < NUM_PIXELS; i++) {
    strip.setPixelColor(i, strip.Color(0, 0, 0));
  }
}

// 초기 설정
void setup() {
  Serial.begin(115200);
  dht.begin();
  strip.begin(); 
  strip.show();
  tft.initR(INITR_BLACKTAB);
  tft.setRotation(3);
  tft.fillScreen(ST77XX_BLACK);

  // SoftAP 시작
  WiFi.softAP(ap_ssid);
  IPAddress IP = WiFi.softAPIP();
  Serial.print("🔧 SoftAP 시작됨, IP 주소: ");
  Serial.println(IP);

  // 서버 엔드포인트 등록
  server.on("/", HTTP_GET, handleRoot);            // (선택) 테스트용 웹페이지
  server.on("/wifi", HTTP_POST, handleWiFiConfig); // 앱에서 Wi-Fi 정보 전송
  server.on("/api/sensor", handleSensorRequest);   // 센서 데이터 요청

  // LED OFF 핸들러
  server.on("/api/led/off", []() {
    clearStrip();
    strip.show();
    server.send(200, "text/plain", "LED is OFF");
    Serial.println("LED OFF command received");
  });

  // 반복적인 LED 핸들러를 하나로 통합
  server.on("/api/led/on", HTTP_GET, []() {
    clearStrip();
    int level = 0;
    if (server.hasArg("level")) {
      level = server.arg("level").toInt(); // "level" 파라미터 값을 정수로 변환
    }

    int ledsToTurnOn = 0;
    if (level == 1) ledsToTurnOn = 4;
    else if (level == 2) ledsToTurnOn = 8;
    else if (level == 3) ledsToTurnOn = 12;

    // NUM_PIXELS를 초과하지 않도록 제한
    ledsToTurnOn = min(ledsToTurnOn, NUM_PIXELS); 

    for (int i = 0; i < ledsToTurnOn; i++) {
      strip.setPixelColor(i, strip.Color(255, 30, 50));
    }
    strip.show();
    
    String message = "LED ON (Level: " + String(level) + ")";
    server.send(200, "text/plain", message);
    Serial.println(message);
  });

  server.begin(); // 서버 시작
}

void loop() {
  server.handleClient(); // 클라이언트 요청 처리

  static unsigned long lastTime = 0;
  unsigned long currentMillis = millis();

  if (currentMillis - lastTime < 5000) {  // 5초 주기로 센서 읽기 및 HTTP 요청
    return;
  }
  lastTime = currentMillis;

  temp  = dht.readTemperature();
  hum   = dht.readHumidity();

  // 센서 값 유효성 검사
  if (isnan(temp) || isnan(hum)) {
    Serial.println("❌ DHT 센서 읽기 실패!");
    return; // 센서 읽기에 실패했으면 이번 주기는 데이터 전송 없이 넘어감
  }
  
  soil  = analogRead(SOIL_PIN);
  light = analogRead(LIGHT_PIN);

  Serial.printf("Temp: %.1f C, Hum: %.1f %%, Soil: %d, Light: %d\n", temp, hum, soil, light);

  bool healthy = (temp > 18 && temp < 30) && (hum > 30 && hum < 70) && (soil > 300 && soil < 3000);
  if (healthy) drawHappyFace();
  else         drawSadFace();

  // 와이파이가 인터넷에 연결된 상태인지 확인
  if (WiFi.status() == WL_CONNECTED) {
    
    HTTPClient http;
    http.begin(ec2_serverUrl);
    http.addHeader("Content-Type", "application/json");

    // 보낼 데이터를 JSON으로 만들기
    StaticJsonDocument<256> doc; // deviceId를 위해 용량 약간 증가
    doc["deviceId"] = deviceId; // 어느 기기에서 보낸 데이터인지 식별
    doc["temperature"] = temp;
    doc["humidity"] = hum;
    doc["soilMoisture"] = soil; // raw analog value
    doc["lightLevel"] = light;

    String jsonPayload;
    serializeJson(doc, jsonPayload);

    // POST 요청으로 JSON 데이터 전송
    Serial.println("서버로 데이터 전송 시도...");
    int httpCode = http.POST(jsonPayload);

    // 서버 응답 확인
    if (httpCode > 0) {
      String response = http.getString();
      Serial.printf("HTTP 응답 코드: %d\n", httpCode);
      Serial.println("응답 내용: " + response);
    } else {
      Serial.printf("HTTP 요청 실패, 오류: %s\n", http.errorToString(httpCode).c_str());
    }

    // 연결 종료
    http.end();
  } else {
    Serial.println("와이파이 연결 안됨. 데이터 전송 건너뜀.");
  }
}