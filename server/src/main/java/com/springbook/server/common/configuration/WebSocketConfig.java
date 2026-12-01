package com.springbook.server.common.configuration;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * Cấu hình WebSocket STOMP dùng chung cho toàn bộ ứng dụng (chat, notifications, realtime updates).
 * Đặt tại common để tái sử dụng xuyên suốt các module.
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

  @Override
  public void registerStompEndpoints(StompEndpointRegistry registry) {
    // Endpoint chung cho toàn hệ thống
    registry.addEndpoint("/ws").setAllowedOriginPatterns("*").withSockJS();

    registry.addEndpoint("/ws").setAllowedOriginPatterns("*");

    // Giữ endpoint /ws/chat để tương thích ngược
    registry.addEndpoint("/ws/chat").setAllowedOriginPatterns("*").withSockJS();

    registry.addEndpoint("/ws/chat").setAllowedOriginPatterns("*");
  }

  @Override
  public void configureMessageBroker(MessageBrokerRegistry registry) {
    // Kênh broadcast chung (/topic) và queue tin nhắn riêng tư theo user (/queue)
    registry.enableSimpleBroker("/topic", "/queue");
    // Prefix dành cho tin nhắn gửi từ client lên server
    registry.setApplicationDestinationPrefixes("/app");
  }
}
