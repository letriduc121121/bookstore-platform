package com.springbook.server.media.service;

import com.springbook.server.media.dto.MediaResponse;
import org.springframework.web.multipart.MultipartFile;

public interface MediaService {
  MediaResponse uploadMedia(Long userId, MultipartFile file);
}
