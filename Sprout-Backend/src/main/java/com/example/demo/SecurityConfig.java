package com.example.demo;

import com.example.demo.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
// 💡 WebMvcConfigurer 관련 import 추가
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;

import java.nio.file.Paths; // 💡 Paths import 추가
import java.util.Arrays;
import java.util.List;

@Configuration
// 💡 WebMvcConfigurer를 구현하여 Resource Handler 기능을 추가합니다.
public class SecurityConfig implements WebMvcConfigurer {

    private final JwtAuthenticationFilter jwtFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    // ⭐️⭐️ 핵심 수정 1: Resource Handler 설정 추가 ⭐️⭐️
    // PlantService에서 저장한 경로(uploaded_plant_images/)와 URL 경로(/images/**)를 매핑합니다.
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 현재 실행 디렉토리의 절대 경로를 가져와서 'uploaded_plant_images' 폴더와 연결
        String rootPath = Paths.get("").toAbsolutePath().toString();

        // 파일 시스템 경로를 URI 형식으로 변환 (Windows/Linux 호환성)
        String externalFilePath = Paths.get(rootPath, "uploaded_plant_images").toUri().toString();

        // 클라이언트의 /images/** 요청을 실제 파일 시스템 경로로 매핑합니다.
        registry.addResourceHandler("/images/**")
                .addResourceLocations(externalFilePath);

        System.out.println("✅ [Resource Handler] 이미지 서빙 경로 등록 완료: " + externalFilePath);
    }

// --------------------------------------------------------------------------------------------------

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // 인증 없이 접근 허용할 경로들
                        .requestMatchers(
                                "/auth/register",           // 회원가입
                                "/auth/login",              // 로그인
                                "/auth/check-username",     // 사용자 이름 중복 체크
                                "/auth/check-email",        // 이메일 중복 체크
                                "/auth/find-email/**",      // 이메일 찾기
                                "/auth/find-password",
                                "/api/**",                  // ESP32가 사용할 /api/ 경로들 허용
                                "/ws/**",                   // 웹소켓 연결 경로 허용
                                "/plants/recommendations",  // 식물 추천 경로 임시 허용
                                "/error",                   // 비밀번호 찾기
                                "/favicon.ico" ,            // 파비콘
                                "/images/**"                // 이미지 경로 허용 (이미 있었음)
                        ).permitAll()

                        // 그 외 모든 요청은 인증 필요
                        .anyRequest().authenticated()
                )
                .formLogin(login -> login.disable())
                .logout(logout -> logout.logoutUrl("/auth/logout")
                        .invalidateHttpSession(true)
                        .deleteCookies("JSESSIONID")
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class); // JWT 필터 추가

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(
                "http://localhost:9090",
                "http://localhost:3000"
                // "http://192.168.45.248:3000" ← 필요 시 여기도 추가
        ));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true); // 쿠키 포함 요청 허용

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}