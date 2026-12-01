package com.springbook.server.common.configuration;

import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.security.SessionAuthenticationConverter;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.*;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;
import tools.jackson.databind.ObjectMapper;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
  @Bean
  PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  SecurityFilterChain security(
      HttpSecurity http,
      ObjectMapper json,
      SessionAuthenticationConverter converter,
      @Qualifier("corsConfigurationSource") CorsConfigurationSource corsConfigurationSource)
      throws Exception {
    return http.csrf(csrf -> csrf.disable())
        .cors(cors -> cors.configurationSource(corsConfigurationSource))
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .requestCache(c -> c.disable())
        .formLogin(f -> f.disable())
        .httpBasic(b -> b.disable())
        .logout(l -> l.disable())
        .authorizeHttpRequests(
            auth ->
                auth.dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR)
                    .permitAll()
                    .requestMatchers(
                        HttpMethod.POST,
                        "/api/v1/auth/login",
                        "/api/v1/auth/register",
                        "/api/v1/auth/google",
                        "/api/v1/auth/guest",
                        "/api/v1/auth/forgot-password",
                        "/api/v1/auth/reset-password")
                    .permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/v1/auth/logout")
                    .authenticated()
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/v1/books",
                        "/api/v1/books/*",
                        "/api/v1/categories",
                        "/api/v1/categories/paged",
                        "/api/v1/orders/lookup")
                    .permitAll()
                    .requestMatchers("/ws", "/ws/**", "/ws/chat", "/ws/chat/**")
                    .permitAll()
                    .requestMatchers("/api/v1/admin/**")
                    .hasRole("ADMIN")
                    .requestMatchers(
                        "/api/v1/books",
                        "/api/v1/books/**",
                        "/api/v1/categories",
                        "/api/v1/categories/**")
                    .hasAnyAuthority("ROLE_ADMIN", "CATALOG_MANAGE")
                    .requestMatchers(HttpMethod.PUT, "/api/v1/orders/*/status")
                    .hasAnyAuthority("ROLE_ADMIN", "ORDER_MANAGE")
                    .requestMatchers("/api/v1/staff/orders", "/api/v1/staff/orders/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ORDER_MANAGE")
                    .requestMatchers("/api/v1/inventory/**")
                    .hasAnyAuthority("ROLE_ADMIN", "WAREHOUSE_MANAGE")
                    .requestMatchers("/api/v1/staff/chat", "/api/v1/staff/chat/**")
                    .hasAnyAuthority("ROLE_ADMIN", "CHAT_MANAGE")
                    .requestMatchers("/api/v1/users/me", "/api/v1/users/me/**")
                    .authenticated()
                    .requestMatchers("/api/v1/media/upload")
                    .hasAnyRole("CUSTOMER", "STAFF", "ADMIN")
                    .requestMatchers(
                        "/api/v1/cart",
                        "/api/v1/cart/**",
                        "/api/v1/chat",
                        "/api/v1/chat/**",
                        "/api/v1/orders",
                        "/api/v1/orders/**",
                        "/api/v1/payments/mock")
                    .hasAnyRole("GUEST", "CUSTOMER", "ADMIN")
                    .anyRequest()
                    .denyAll())
        .exceptionHandling(
            e ->
                e.authenticationEntryPoint(
                        (req, res, ex) -> write(json, res, 401, "Bạn cần đăng nhập"))
                    .accessDeniedHandler(
                        (req, res, ex) -> write(json, res, 403, "Bạn không có quyền truy cập")))
        .oauth2ResourceServer(
            oauth ->
                oauth
                    .jwt(jwt -> jwt.jwtAuthenticationConverter(converter))
                    .authenticationEntryPoint(
                        (req, res, ex) -> write(json, res, 401, "Phiên đăng nhập không hợp lệ"))
                    .accessDeniedHandler(
                        (req, res, ex) -> write(json, res, 403, "Bạn không có quyền truy cập")))
        .build();
  }

  @Bean
  CorsConfigurationSource corsConfigurationSource(
      @Value("${app.cors.allowed-origins}") List<String> origins) {
    var cleanOrigins = origins.stream().map(String::trim).filter(o -> !o.isEmpty()).toList();
    var config = new CorsConfiguration();
    config.setAllowedOriginPatterns(cleanOrigins);
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(List.of("*"));
    config.setExposedHeaders(List.of("Authorization", "Content-Disposition"));
    config.setAllowCredentials(true);
    config.setMaxAge(3600L);
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return source;
  }

  private void write(ObjectMapper json, HttpServletResponse response, int status, String message)
      throws IOException {
    response.setStatus(status);
    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
    response.setCharacterEncoding("UTF-8");
    response.getWriter().write(json.writeValueAsString(ApiResponse.error(message)));
  }
}
