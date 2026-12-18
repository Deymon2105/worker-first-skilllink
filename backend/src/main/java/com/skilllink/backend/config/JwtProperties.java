package com.skilllink.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
        String secret,
        String devSecret,
        long accessTokenMinutes,
        long refreshTokenDays,
        String issuer,
        boolean cookieSecure) {
}
