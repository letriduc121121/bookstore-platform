package com.springbook.server.common.security;

public record CurrentUser(Long id, String role, String sessionId) {}
