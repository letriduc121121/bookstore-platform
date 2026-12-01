package com.springbook.server.media.service.impl;

import com.cloudinary.Cloudinary;
import com.springbook.server.common.exception.AppException;
import com.springbook.server.media.dto.MediaResponse;
import com.springbook.server.media.service.MediaService;
import java.io.IOException;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class MediaServiceImpl implements MediaService {
  private static final long MAX_SIZE = 5L * 1024 * 1024;
  private static final Set<String> TYPES = Set.of("image/jpeg", "image/png", "image/webp");
  private final Cloudinary cloudinary;

  public MediaResponse uploadMedia(Long userId, MultipartFile file) {
    if (file.isEmpty()) throw new AppException(HttpStatus.BAD_REQUEST, "File ảnh trống");
    if (file.getSize() > MAX_SIZE)
      throw new AppException(HttpStatus.PAYLOAD_TOO_LARGE, "Ảnh tối đa 5 MB");
    if (file.getContentType() == null || !TYPES.contains(file.getContentType())) {
      throw new AppException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Chỉ hỗ trợ JPG, PNG, WebP");
    }
    try {
      byte[] bytes = file.getBytes();
      if (!matchesSignature(bytes, file.getContentType())) {
        throw new AppException(
            HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Nội dung file không đúng định dạng ảnh");
      }
      if (cloudinary.config.cloudName == null
          || cloudinary.config.cloudName.isBlank()
          || cloudinary.config.apiKey == null
          || cloudinary.config.apiKey.isBlank()
          || cloudinary.config.apiSecret == null
          || cloudinary.config.apiSecret.isBlank()) {
        throw new AppException(HttpStatus.SERVICE_UNAVAILABLE, "Chưa cấu hình Cloudinary");
      }
      var uploaded =
          cloudinary
              .uploader()
              .upload(
                  bytes,
                  Map.of(
                      "folder",
                      "spring-book/users/" + userId,
                      "resource_type",
                      "image",
                      "unique_filename",
                      true,
                      "overwrite",
                      false));
      return new MediaResponse(
          (String) uploaded.get("secure_url"),
          (String) uploaded.get("public_id"),
          file.getContentType(),
          file.getSize());
    } catch (IOException ex) {
      throw new AppException(HttpStatus.BAD_GATEWAY, "Không thể tải ảnh lên Cloudinary");
    }
  }

  private boolean matchesSignature(byte[] bytes, String type) {
    if (bytes.length < 12) return false;
    return switch (type) {
      case "image/jpeg" ->
          (bytes[0] & 255) == 255 && (bytes[1] & 255) == 216 && (bytes[2] & 255) == 255;
      case "image/png" ->
          Arrays.equals(
              Arrays.copyOf(bytes, 8), new byte[] {(byte) 137, 80, 78, 71, 13, 10, 26, 10});
      case "image/webp" ->
          bytes[0] == 'R'
              && bytes[1] == 'I'
              && bytes[2] == 'F'
              && bytes[3] == 'F'
              && bytes[8] == 'W'
              && bytes[9] == 'E'
              && bytes[10] == 'B'
              && bytes[11] == 'P';
      default -> false;
    };
  }
}
