#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7735.h>
#include <Adafruit_NeoPixel.h>
#include <DHT.h>
#include <WebServer.h>
#include <WiFi.h>
#include <ArduinoJson.h>

// --- 기본 설정 ---
const char* ap_ssid = "ESP32_Setup"; // SoftAP 모드일 때의 Wi-Fi 이름
const char* ec2_serverUrl = "http://3.219.84.242:9090/api/sensor"; //EC2주소
const char* deviceId = "living_room_pot_1"; // 이 기기의 고유 ID
const char* apiKey = "esp32-project-secret-key-123"; // EC2 서버와 약속한 비밀 API 키

// --- 핀 설정 ---
#define SOIL_PIN    34
#define DHTPIN      15
#define DHTTYPE     DHT22
#define LIGHT_PIN   35
#define LED_PIN     16
#define NUM_PIXELS  12
#define TFT_CS      5
#define TFT_DC      2
#define TFT_RST     4

// --- 객체 선언 ---
DHT dht(DHTPIN, DHTTYPE);
Adafruit_ST7735 tft = Adafruit_ST7735(TFT_CS, TFT_DC, TFT_RST);
Adafruit_NeoPixel strip(NUM_PIXELS, LED_PIN, NEO_GRB + NEO_KHZ800);
WebServer server(8090);

// --- 전역 변수 ---
float temp, hum;
int soil, light;
String inputSSID = "";
String inputPassword = "";

// --- 함수 선언 ---
void handleRoot();
void handleWiFiConfig();
void connectToWiFi(const char* ssid, const char* password);
void handleSensorRequest();
void drawHappyFace();
void drawSadFace();
void clearStrip();
void printPublicIP();


void setup() {
  Serial.begin(115200);
  dht.begin();
  strip.begin(); 
  strip.show();
  tft.initR(INITR_BLACKTAB);
  tft.setRotation(3);
  tft.fillScreen(ST77XX_BLACK);

  // SoftAP 모드로 시작하여 Wi-Fi 설정을 기다림
  WiFi.softAP(ap_ssid);
  IPAddress IP = WiFi.softAPIP();
  Serial.print("🔧 SoftAP 시작됨, IP 주소: ");
  Serial.println(IP);
  Serial.println("스마트폰/PC에서 'ESP32_Setup' Wi-Fi에 연결 후, 웹 브라우저에서 192.168.4.1:8090으로 접속하세요.");


  // --- 웹 서버 엔드포인트 등록 ---
  server.on("/", HTTP_GET, handleRoot);
  server.on("/wifi", HTTP_POST, handleWiFiConfig);
  server.on("/api/sensor", handleSensorRequest); // 로컬 앱용 센서 API

  // LED 제어 핸들러
  server.on("/api/led/off", []() {
    clearStrip();
    strip.show();
    server.send(200, "text/plain", "LED is OFF");
    Serial.println("LED OFF command received");
  });

  server.on("/api/led/on", HTTP_GET, []() {
    clearStrip();
    int level = server.hasArg("level") ? server.arg("level").toInt() : 0;
    int ledsToTurnOn = 0;
    if (level == 1) ledsToTurnOn = 4;
    else if (level == 2) ledsToTurnOn = 8;
    else if (level == 3) ledsToTurnOn = 12;
    
    ledsToTurnOn = min(ledsToTurnOn, NUM_PIXELS); 

    for (int i = 0; i < ledsToTurnOn; i++) {
      strip.setPixelColor(i, strip.Color(255, 30, 50));
    }
    strip.show();
    
    String message = "LED ON (Level: " + String(level) + ")";
    server.send(200, "text/plain", message);
    Serial.println(message);
  });

  server.begin(); // 웹 서버 시작
}

void loop() {
  server.handleClient(); // SoftAP 또는 로컬 네트워크 클라이언트 요청 처리

  static unsigned long lastTime = 0;
  unsigned long currentMillis = millis();

  // 5초마다 센서 데이터 읽고 서버로 전송
  if (currentMillis - lastTime < 5000) {
    return;
  }
  lastTime = currentMillis;

  // 센서 값 읽기
  temp = dht.readTemperature();
  hum  = dht.readHumidity();

  if (isnan(temp) || isnan(hum)) {
    Serial.println("❌ DHT 센서 읽기 실패!");
    return;
  }
  
  soil  = analogRead(SOIL_PIN);
  light = analogRead(LIGHT_PIN);

  Serial.printf("Temp: %.1f C, Hum: %.1f %%, Soil: %d, Light: %d\n", temp, hum, soil, light);

  // 식물 상태에 따라 TFT 화면 변경
  bool healthy = (temp > 18 && temp < 30) && (hum > 30 && hum < 70) && (soil > 300 && soil < 3000);
  if (healthy) drawHappyFace();
  else       drawSadFace();

  // Wi-Fi가 인터넷에 연결된 경우에만 EC2 서버로 데이터 전송
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(ec2_serverUrl);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("X-API-Key", apiKey); // 보안을 위한 API 키 헤더 추가

    StaticJsonDocument<256> doc;
    doc["deviceId"] = deviceId;
    doc["temperature"] = temp;
    doc["humidity"] = hum;
    doc["soilMoisture"] = soil;
    doc["lightLevel"] = light;

    String jsonPayload;
    serializeJson(doc, jsonPayload);

    Serial.println("서버로 데이터 전송 시도...");
    int httpCode = http.POST(jsonPayload);

    if (httpCode > 0) {
      String response = http.getString();
      Serial.printf("HTTP 응답 코드: %d\n", httpCode);
      Serial.println("응답 내용: " + response);
    } else {
      Serial.printf("HTTP 요청 실패, 오류: %s\n", http.errorToString(httpCode).c_str());
    }
    http.end();
  } else {
    Serial.println("와이파이 연결 안됨. 데이터 전송 건너뜀.");
  }
}

// --- 이하 함수 정의 ---

const char* htmlPage = R"rawliteral(
<!DOCTYPE html><html><body><h1>ESP32 WiFi 설정</h1><form action="/wifi" method="post">SSID: <input type="text" name="ssid"><br>Password: <input type="password" name="password"><br><input type="submit" value="Submit"></form></body></html>
)rawliteral";

void handleRoot() {
  server.send(200, "text/html", htmlPage);
}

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

void connectToWiFi(const char* ssid, const char* password) {
  WiFi.softAPdisconnect(true);
  delay(1000);
  WiFi.begin(ssid, password);
  Serial.println("📡 WiFi 연결 시도 중...");
  int maxAttempts = 20;
  while (WiFi.status() != WL_CONNECTED && maxAttempts-- > 0) {
    delay(500);
    Serial.print(".");
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ 연결 성공!");
    Serial.print("IP 주소 (사설): ");
    Serial.println(WiFi.localIP());
    printPublicIP(); // 공인 IP 조회 함수 호출
  } else {
    Serial.println("\n❌ 연결 실패. 설정 모드로 돌아갑니다.");
    WiFi.disconnect(true);
    WiFi.softAP(ap_ssid);
    IPAddress IP = WiFi.softAPIP();
    Serial.print("🔧 SoftAP 재시작됨, IP 주소: ");
    Serial.println(IP);
  }
}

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

void drawHappyFace() {
  tft.fillScreen(ST77XX_YELLOW);
  tft.fillCircle(40, 60, 5, ST77XX_BLACK);
  tft.fillCircle(88, 60, 5, ST77XX_BLACK);
  tft.fillRect(48, 95, 32, 8, ST77XX_BLACK);
  tft.fillCircle(48, 95, 4, ST77XX_BLACK);
  tft.fillCircle(80, 95, 4, ST77XX_BLACK);
}

void drawSadFace() {
  tft.fillScreen(ST77XX_YELLOW);
  tft.fillCircle(40, 60, 5, ST77XX_BLACK);
  tft.fillCircle(88, 60, 5, ST77XX_BLACK);
  tft.drawLine(48, 110, 64, 100, ST77XX_BLACK);
  tft.drawLine(64, 100, 80, 110, ST77XX_BLACK);
}

void clearStrip() {
  for (int i = 0; i < NUM_PIXELS; i++) {
    strip.setPixelColor(i, strip.Color(0, 0, 0));
  }
}

void printPublicIP() {
  HTTPClient http;
  http.begin("http://api.ipify.org"); 
  int httpCode = http.GET();
  if (httpCode == HTTP_CODE_OK) {
    String publicIp = http.getString();
    Serial.print("🌐 나의 공인 IP 주소: ");
    Serial.println(publicIp);
  } else {
    Serial.printf("❌ 공인 IP 조회 실패, 오류 코드: %d\n", httpCode);
  }
  http.end();
}