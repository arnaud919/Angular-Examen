package com.hb.cda.springorm.security;

import java.util.Arrays;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {

    @Value("${frontend.url}")
    private String frontUrl;

    @Bean
    SecurityFilterChain authConfig(HttpSecurity http) throws Exception {

        // 401 sans en-tête WWW-Authenticate
        AuthenticationEntryPoint noChallenge401
                = (req, res, ex) -> res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);

        http
                .cors(c -> c.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
                // ⬇️ IMPORTANT : pas de challenge Basic
                .httpBasic(b -> b.authenticationEntryPoint(noChallenge401))
                .exceptionHandling(e -> e.authenticationEntryPoint(noChallenge401))
                .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/api/picture/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/images/**").permitAll()
                .requestMatchers("/api/account/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/picture/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/picture/**").authenticated()
                .requestMatchers(HttpMethod.PATCH, "/api/picture/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/picture/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/comment/**").authenticated()
                .anyRequest().permitAll()
                )
                .logout(l -> l
                .logoutUrl("/api/logout")
                .deleteCookies("JSESSIONID")
                .clearAuthentication(true)
                .invalidateHttpSession(true)
                .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.OK))
                );

        return http.build();
    }

    @Bean
    PasswordEncoder getEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    private CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowCredentials(true);
        configuration.setAllowedOrigins(Arrays.asList(frontUrl)); // ex: http://localhost:4200
        configuration.setAllowedMethods(Arrays.asList("*"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
