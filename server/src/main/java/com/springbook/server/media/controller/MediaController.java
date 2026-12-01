package com.springbook.server.media.controller;

import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.security.CurrentUser;
import com.springbook.server.media.dto.MediaResponse;
import com.springbook.server.media.service.MediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** API tải lên tệp hình ảnh/media. */
@RestController
@RequestMapping("/api/v1/media")
@RequiredArgsConstructor
public class MediaController {
  private final MediaService media;

  @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<ApiResponse<MediaResponse>> upload(
      @AuthenticationPrincipal CurrentUser user, @RequestPart("file") MultipartFile file) {
    return ResponseEntity.ok(ApiResponse.ok(media.uploadMedia(user.id(), file)));
  }
}
