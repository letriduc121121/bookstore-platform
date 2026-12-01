package com.springbook.server.media.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MediaResponse {
  private final String url;
  private final String publicId;
  private final String contentType;
  private final long size;
}
