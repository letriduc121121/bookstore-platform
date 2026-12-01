package com.springbook.server.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ChatMessageRequest {
  @NotBlank(message = "Nội dung tin nhắn không được để trống")
  @Size(max = 2000, message = "Nội dung tin nhắn tối đa 2000 ký tự")
  private String content;

  private String clientMessageId;

  @Builder
  public ChatMessageRequest(String content, String clientMessageId) {
    this.content = content;
    this.clientMessageId = clientMessageId;
  }
}
