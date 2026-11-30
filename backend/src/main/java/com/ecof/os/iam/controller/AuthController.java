package com.ecof.os.iam.controller;

import com.ecof.os.common.api.ApiResponse;
import com.ecof.os.common.exception.BusinessRuleException;
import com.ecof.os.common.exception.ResourceNotFoundException;
import com.ecof.os.common.security.JwtTokenProvider;
import com.ecof.os.iam.entity.UserEntity;
import com.ecof.os.iam.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Authentication and user session endpoints (BE 1 domain reference).
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}

    public record UserSummaryDto(
            UUID id,
            String email,
            String fullName,
            String systemRole,
            String careerLevel,
            BigDecimal baseMonthlySalary
    ) {
        public static UserSummaryDto from(UserEntity u) {
            return new UserSummaryDto(u.getId(), u.getEmail(), u.getFullName(), u.getSystemRole(), u.getCareerLevel(), u.getBaseMonthlySalary());
        }
    }

    public record LoginResponse(String accessToken, UserSummaryDto user) {}

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        UserEntity user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new BusinessRuleException("Email hoặc mật khẩu không đúng."));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BusinessRuleException("Email hoặc mật khẩu không đúng.");
        }
        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail(), user.getSystemRole());
        return ApiResponse.ok("Đăng nhập thành công", new LoginResponse(token, UserSummaryDto.from(user)));
    }

    @GetMapping("/me")
    public ApiResponse<UserSummaryDto> currentUser(Authentication authentication) {
        if (authentication == null) {
            throw new BusinessRuleException("Chưa đăng nhập.");
        }
        UserEntity user = userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản hiện tại."));
        return ApiResponse.ok(UserSummaryDto.from(user));
    }

    @GetMapping("/demo-accounts")
    public ApiResponse<List<UserSummaryDto>> listDemoAccounts() {
        List<UserSummaryDto> accounts = userRepository.findAll().stream()
                .map(UserSummaryDto::from)
                .toList();
        return ApiResponse.ok(accounts);
    }
}
