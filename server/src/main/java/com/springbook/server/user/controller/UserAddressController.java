package com.springbook.server.user.controller;

import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.security.CurrentUser;
import com.springbook.server.user.dto.request.UserAddressRequest;
import com.springbook.server.user.dto.response.UserAddressResponse;
import com.springbook.server.user.service.UserAddressService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** API quản lý sổ địa chỉ nhận hàng cá nhân. */
@RestController
@RequestMapping("/api/v1/users/me/addresses")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class UserAddressController {
  private final UserAddressService addressService;

  @GetMapping
  public ResponseEntity<ApiResponse<List<UserAddressResponse>>> list(
      @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(addressService.listUserAddresses(user.id())));
  }

  @GetMapping("/{id}")
  public ResponseEntity<ApiResponse<UserAddressResponse>> get(
      @AuthenticationPrincipal CurrentUser user, @PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(addressService.getUserAddress(user.id(), id)));
  }

  @PostMapping
  public ResponseEntity<ApiResponse<UserAddressResponse>> create(
      @AuthenticationPrincipal CurrentUser user,
      @Valid @RequestBody UserAddressRequest userAddressRequest) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(addressService.createUserAddress(user.id(), userAddressRequest)));
  }

  @PutMapping("/{id}")
  public ResponseEntity<ApiResponse<UserAddressResponse>> update(
      @AuthenticationPrincipal CurrentUser user,
      @PathVariable @Positive Long id,
      @Valid @RequestBody UserAddressRequest userAddressRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(addressService.updateUserAddress(user.id(), id, userAddressRequest)));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<ApiResponse<Void>> delete(
      @AuthenticationPrincipal CurrentUser user, @PathVariable @Positive Long id) {
    addressService.deleteUserAddress(user.id(), id);
    return ResponseEntity.ok(ApiResponse.ok(null));
  }

  @PutMapping("/{id}/default")
  public ResponseEntity<ApiResponse<UserAddressResponse>> setDefault(
      @AuthenticationPrincipal CurrentUser user, @PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(addressService.setDefaultUserAddress(user.id(), id)));
  }
}
