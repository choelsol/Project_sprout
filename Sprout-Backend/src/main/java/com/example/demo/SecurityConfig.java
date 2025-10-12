package com.example.demo;

import com.example.demo.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

// 추가
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;
import java.util.List;

@Configuration
// 수정 1: WebMvcConfigurer 인터페이스 구현
public class SecurityConfig implements WebMvcConfigurer {

    private final JwtAuthenticationFilter jwtFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    // 수정 2: 정적 리소스 핸들러 명시적 등록 (핵심 해결책)
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 앱에서 /images/ 경로로 요청이 오면, Spring이 JAR 외부의 'file:./images/' 폴더를 탐색하도록 명시합니다.
        // setCachePeriod(0)으로 캐시를 비활성화하여 등록 직후 새 파일을 즉시 인식하게 합니다.
        registry.addResourceHandler("/images/**")
                .addResourceLocations("classpath:/static/", "file:./images/")
                .setCachePeriod(0);
    }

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
                        "/images/**"// 파비콘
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
