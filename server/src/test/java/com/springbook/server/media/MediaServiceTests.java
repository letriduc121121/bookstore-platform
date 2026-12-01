package com.springbook.server.media;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.cloudinary.*;
import com.springbook.server.common.exception.AppException;
import com.springbook.server.media.service.impl.MediaServiceImpl;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

class MediaServiceTests {
  @Test
  void uploadsImageAndReturnsCloudinaryUrl() throws Exception {
    Cloudinary cloudinary =
        spy(new Cloudinary(Map.of("cloud_name", "test", "api_key", "test", "api_secret", "test")));
    Uploader uploader = mock(Uploader.class);
    doReturn(uploader).when(cloudinary).uploader();
    when(uploader.upload(any(byte[].class), anyMap()))
        .thenReturn(
            Map.of(
                "secure_url",
                "https://res.cloudinary.com/test/image.png",
                "public_id",
                "image-id"));
    var service = new MediaServiceImpl(cloudinary);
    byte[] png =
        Base64.getDecoder()
            .decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9WQAAAAASUVORK5CYII=");
    var response =
        service.uploadMedia(1L, new MockMultipartFile("file", "image.png", "image/png", png));
    assertThat(response.getUrl()).isEqualTo("https://res.cloudinary.com/test/image.png");
    assertThat(response.getPublicId()).isEqualTo("image-id");
    verify(uploader)
        .upload(
            any(byte[].class),
            argThat(
                options ->
                    "image".equals(options.get("resource_type"))
                        && Boolean.FALSE.equals(options.get("overwrite"))));
  }

  @Test
  void rejectsOversizedUploadBeforeCallingProvider() {
    Cloudinary cloudinary = mock(Cloudinary.class);
    var service = new MediaServiceImpl(cloudinary);
    var file =
        new MockMultipartFile("file", "large.png", "image/png", new byte[5 * 1024 * 1024 + 1]);
    assertThatThrownBy(() -> service.uploadMedia(1L, file))
        .isInstanceOf(AppException.class)
        .satisfies(ex -> assertThat(((AppException) ex).getStatus().value()).isEqualTo(413));
    verifyNoInteractions(cloudinary);
  }
}
