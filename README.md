# 🌱 SPROUT
<img width="1090" height="613" alt="Image" src="https://github.com/user-attachments/assets/2e6e697f-ca2f-491a-b826-13af98c1adee" />
> 프로젝트 기간: 2025.3.1 ~ 2025.11.11 ✅
<br/>
<br/>

# 0. 시작하기 ✅
```bash
$ npm start
```

<br/>

# 01. 프로젝트 소개

- Sprout는 IoT 기반 센서를 활용하여 실내 식물을 키우는 사용자가 **환경을 실시간 모니터링하고 직접 제어**할 수 있도록 돕는 스마트 식물 관리 앱입니다.
- 조도, 온·습도, 토양 수분 등 식물 생육에 필요한 환경 정보를 스마트폰 앱을 통해 실시간 확인할 수 있습니다.
- 앱에서 직접 LED 조명 제어와 같은 환경 조절도 가능합니다.
- 사용자가 자신이 키우는 식물을 앱에 등록하고, 식물의 상태와 관리 기록을 손쉽게 관리할 수 있습니다.

<br/>

## 팀원 구성

|                                                                   **💻 박민희**                                                                   |                                                                  **💻 최진솔**                                                                   |                                                                    **🎨 민도현**                                                                     |                                                              **🎨 정현오**                                                              |  
| :-----------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------: |  
| <img src="https://user-images.githubusercontent.com/101047198/210518336-408da4b2-351e-4d67-86f1-91984b8fded8.jpg" height=180 width=180> | <img src="https://user-images.githubusercontent.com/101047198/210518408-1fca5791-254b-45e3-b4be-bc66a4130c3d.jpg" height=180 width=180> | <img src="https://user-images.githubusercontent.com/101047198/210600050-8aa5ffaf-9a45-48cb-acb9-f1eadee3e522.jpg" height=180 width=180> | <img src="https://user-images.githubusercontent.com/101047198/210518383-86070850-bb83-462b-ad7c-b8b39fec5cab.jpg" height=180 width=180> |  
| **github**: [minheee0](#) | **github**: [choelsol](#) | **github**: [mindo0118](#) | **github**: [hyeon-oo](#) |  
| ![BackEnd](https://img.shields.io/badge/BackEnd-ff6f61)</br>| ![BackEnd](https://img.shields.io/badge/BackEnd-ff6f61) | ![FrontEnd](https://img.shields.io/badge/FrontEnd-3f97fb)</br> ![Team%20Leader](https://img.shields.io/badge/-Team%20leader-yellow) </br> | ![FrontEnd](https://img.shields.io/badge/FrontEnd-3f97fb) |  

|                                                                   **📡 김다연**                                                                   |                                                                  **📡 김민정**                                                                   |  
| :-----------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------: |  
| <img src="https://user-images.githubusercontent.com/101047198/210518336-408da4b2-351e-4d67-86f1-91984b8fded8.jpg" height=180 width=180> | <img src="https://user-images.githubusercontent.com/101047198/210518408-1fca5791-254b-45e3-b4be-bc66a4130c3d.jpg" height=180 width=180> |  
| **github**: [double2-22](#) | **github**: [gnujnim475](#) |  
| ![IoT](https://img.shields.io/badge/IoT-00c853) | ![IoT](https://img.shields.io/badge/IoT-00c853) |  

<br/>
<br/>

# 02. 프로젝트 주요 기능
1. **회원가입 및 로그인**  
   - 이메일/비밀번호 기반 인증  
   - JWT 토큰으로 세션 관리  
<div style="display: flex; justify-content: center; gap: 20px;">
  <img 
    src="https://github.com/user-attachments/assets/9addb956-70c4-482f-87d1-179abc7b469f"
    alt="Image1"
    width="154"
    height="358"
    style="box-shadow: 0 4px 12px rgba(0,0,0,0.3); border-radius: 12px;">
  
  <img 
    src="https://github.com/user-attachments/assets/2c299c82-6f58-47ca-811f-1a55ff20ce3f"
    alt="Image2"
    width="154"
    height="358"
    style="box-shadow: 0 4px 12px rgba(0,0,0,0.3); border-radius: 12px;">
</div>

2. **초기 사용자 맞춤 식물 추천**  
   - 3가지 질문에 따라 적합한 3종의 식물 추천
   - 추천 식물 3종 실시간 표시 
   ![추천 화면](./assets/recommend.gif)

3. **식물 등록 및 성장 일지**
   - 반려식물 정보를 등록하고 관리하는 기능
   - 캘린더에서 메모 작성 및 날짜별 식물 스티커 표시
   ![식물 관리 화면](./assets/plant_manage.png)

5. **실시간 환경 모니터링 및 알림 기능**
   - 등록된 식물은 IoT 기기와 연동되어 조도, 온도, 습도, 토양 수분을 실시간 모니터링
   - 상태 변화 시 알림 제공 
     ![메인 화면](./assets/plant_manage.png)

<br/>
<br/>

# 03. 프로젝트 기술 스택
| Front-end | Back-end | Database | Cloud/Server | IoT/Hardware | Tools |
|-----------|----------|---------|--------------|---------------|-------|
| ![React Native](https://img.shields.io/badge/react-61DAFB?style=for-the-badge&logo=react&logoColor=black) <br> ![Expo](https://img.shields.io/badge/expo-000000?style=for-the-badge&logo=expo&logoColor=white) <br> ![Android Studio](https://img.shields.io/badge/android%20studio-3DDC84?style=for-the-badge&logo=android&logoColor=white) | ![Spring Boot](https://img.shields.io/badge/spring-6DB33F?style=for-the-badge&logo=spring&logoColor=white) | ![AWS Aurora](https://img.shields.io/badge/Aurora-232F3E?style=for-the-badge&logo=amazonaws&logoColor=white) <br> (MySQL 호환) | ![AWS EC2](https://img.shields.io/badge/EC2-232F3E?style=for-the-badge&logo=amazonaws&logoColor=white) <br> ![Linux](https://img.shields.io/badge/linux-FCC624?style=for-the-badge&logo=linux&logoColor=black) | ![Arduino](https://img.shields.io/badge/arduino-00979D?style=for-the-badge&logo=arduino&logoColor=white) | ![GitHub](https://img.shields.io/badge/github-181717?style=for-the-badge&logo=github&logoColor=white) <br> ![Git](https://img.shields.io/badge/git-F05032?style=for-the-badge&logo=git&logoColor=white) |

<br/>
<br/>

# 04. 프로젝트 구조
![프로젝트 구조](./assets/pro.png)

<br/>
<br/>

# 05. 역할 분담
| 팀 | 팀원 | 담당 기능 |
|----|------|-----------|
| ![FrontEnd](https://img.shields.io/badge/FrontEnd-3f97fb) | 민도현 | 식물 등록/성장 일지 페이지 UI, IoT 디바이스 제어 UI |
| ![FrontEnd](https://img.shields.io/badge/FrontEnd-3f97fb) | 정현오 | 메인/시작/검색 페이지 UI, 알림 페이지 및 IoT 페이지 UI |
| ![BackEnd](https://img.shields.io/badge/BackEnd-ff6f61) | 박민희 | 회원가입/로그인 등 인증 기능, 맞춤 식물 추천 기능, 회원 DB 설계 |
| ![BackEnd](https://img.shields.io/badge/BackEnd-ff6f61) | 최진솔 | 식물 등록/성장 일지 기능, 관련 DB 설계 |
| ![IoT](https://img.shields.io/badge/IoT-00c853) | 김다연 | AWS 인프라 구축 및 연동, 센서 연결 및 디바이스 외형 제작 |
| ![IoT](https://img.shields.io/badge/IoT-00c853) | 김민정 | AWS 인프라 구축 및 연동, IoT 센서 장착 및 데이터 수집 |

<br/>
<br/>

# 06. 참고 자료
- [농사로 API 문서](https://www.nongsaro.go.kr) - 식물 정보 및 추천 기능 활용

❤️ 용어 정리 ❤️ 알고 가면 좋아요 ❤️

- Git push : 내가 수정한 내용 프로젝트 파일 업로드
- Git pull : 깃에 저장된 최신 파일 내용 업데이트

——————————————————————————————————————————————————————————

⚠️ 필쑤!!!!!!!!! 작업하기 전. 항상.(터미널에서 cd로 프로젝트 들어가 있는 상태에서)!!!!!!!!!!!! ⚠️

- git pull origin master // (최근 수정 내용 가져오기)

‼️충돌 방지‼️ 두 명이 같은 파일을 수정해서 푸시하면 두 명이 작업한 같은 파일 내용이 겹쳐짐. -> 충돌 개노답.

—————————————————————————————————————————————————————————

 👾 푸시 방법 (터미널에서 cd로 프로젝트 들어가 있는 상태에서) 👾

1. git add . // (변경 사항 저장 의미)
3. git commit -m “변경 사항 코멘트 적기 “ // 예시) git commit -m “회원정보 수정 완료“ 요렇게 쓰능고
4. git push origin master // 푸시하기

‼️자주 자주 푸시 해야 함. 하루 할당량의 작업 끝나거나 작게 파일 수정된 내용 있으면 올리고 자야 됨. (기능 완성이 안돼도.!!)‼️
———————————————————————————————————————————————————————

DROP DATABASE IF EXISTS plantapp_db;

-- 데이터베이스 생성 (utf8mb4 적용)
CREATE DATABASE plantapp_db 
    DEFAULT CHARACTER SET utf8mb4 
    DEFAULT COLLATE utf8mb4_general_ci;

-- 사용할 데이터베이스 선택
USE plantapp_db;

-- 사용자 테이블 생성 (utf8mb4 적용)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY, 
    username VARCHAR(255) UNIQUE NOT NULL, 
    password VARCHAR(255) NOT NULL, 
    email VARCHAR(255) UNIQUE NOT NULL 
);

-- 식물 일지
CREATE TABLE growth_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    memo TEXT NOT NULL,
    log_date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_growth_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 식물 등록
CREATE TABLE plants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    water_cycle_days INT NOT NULL,        
    water_cycle_code TINYINT NOT NULL,     
    light_exposure_code TINYINT NOT NULL,  
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 테이블 삭제
DROP TABLE users;

-- 테이블 데이터 확인
SELECT * FROM users;
