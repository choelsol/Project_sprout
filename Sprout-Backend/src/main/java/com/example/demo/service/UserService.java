package com.example.demo.service;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.ArrayList;
import java.util.Optional;

@Service
public class UserService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    // 로그인 메서드 (이메일을 사용)
    public boolean login(String email, String password) {
        // 이메일로 사용자 조회
        User user = userRepository.findByEmail(email);
        if (user == null) {
            System.out.println("⚠️ 로그인 실패: 사용자가 존재하지 않습니다.");
            return false;
        }

        // 비밀번호 비교
        if (user.getPassword() != null && passwordEncoder.matches(password, user.getPassword())) {
            return true;
        } else {
            System.out.println("⚠️ 로그인 실패: 비밀번호 불일치");
            return false;
        }
    }

    // 회원가입 메서드
    public String register(User user) {
        // 필수 정보 체크
        if (user.getEmail() == null || user.getEmail().isEmpty()) {
            return "Email cannot be empty!";
        }

        if (user.getUsername() == null || user.getUsername().isEmpty()) {
            return "Username cannot be empty!";
        }

        if (user.getPassword() == null || user.getPassword().isEmpty()) {
            return "Password cannot be empty!";
        }

        // 이메일 중복 체크
        if (userRepository.findByEmail(user.getEmail()) != null) {
            return "Email already exists!";
        }

        // 사용자 이름 중복 체크
        if (userRepository.findByUsername(user.getUsername()) != null) {
            return "Username already exists!";
        }

        // 비밀번호 해시화 후 저장
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // 사용자 저장
        userRepository.save(user);
        return "User registered successfully!";
    }

    // 비밀번호 변경 메서드
    public String changePassword(String email, String oldPassword, String newPassword) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            return "User not found!";
        }

        // 기존 비밀번호 확인
        if (user.getPassword() != null && passwordEncoder.matches(oldPassword, user.getPassword())) {
            // 새 비밀번호가 유효한지 확인
            if (newPassword == null || newPassword.isEmpty()) {
                return "New password cannot be empty!";
            }
            
            // 비밀번호 변경
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);
            return "Password changed successfully!";
        } else {
            return "Old password does not match!";
        }
    }
    
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Optional<User> userOpt = userRepository.findByEmail(email);
        User user = userOpt.orElseThrow(() -> 
            new UsernameNotFoundException("User not found with email: " + email));
        return new org.springframework.security.core.userdetails.User(user.getEmail(), user.getPassword(), new ArrayList<>());
    }

    public User updateUser(String email, User userDetails) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        User user = userOpt.orElseThrow(() -> 
            new UsernameNotFoundException("User not found with email: " + email));
        // ... (이하 생략)
    }

    public void someMethodRequiringAuthentication(String jwt, String email) {
        if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = this.loadUserByUsername(email);
            if (jwtUtil.validateToken(jwt, userDetails)) {
                Optional<User> userOpt = userRepository.findByEmail(email);
                if (userOpt.isPresent()) { // 사용자가 존재하는지 확인
                    User user = userOpt.get();
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        user, null, userDetails.getAuthorities());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        }
    }
}
