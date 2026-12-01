package com.springbook.server.user.controller;

import com.springbook.server.common.dto.*;
import com.springbook.server.user.dto.request.AccountRequest;
import com.springbook.server.user.dto.request.PermissionsRequest;
import com.springbook.server.user.dto.request.StatusUpdateRequest;
import com.springbook.server.user.dto.response.AccountResponse;
import com.springbook.server.user.dto.response.PasswordResetResponse;
import com.springbook.server.user.model.Role;
import com.springbook.server.user.service.AccountService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/** API quản lý tài khoản nhân viên và phân quyền dành cho quản trị viên. */
@RestController
@RequestMapping("/api/v1/admin/staff")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class StaffAdminController {
  private final AccountService accounts;

  @GetMapping
  public ResponseEntity<ApiResponse<PageResponse<AccountResponse>>> list(
      @RequestParam(defaultValue = "") String keyword,
      @RequestParam(required = false) String status,
      @RequestParam(required = false) Boolean active,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(
        ApiResponse.ok(accounts.listAccounts(Role.STAFF, keyword, status, active, page, size)));
  }

  @GetMapping("/{id}")
  public ResponseEntity<ApiResponse<AccountResponse>> get(@PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(accounts.getAccount(Role.STAFF, id)));
  }

  @PostMapping
  public ResponseEntity<ApiResponse<AccountResponse>> create(
      @Valid @RequestBody AccountRequest accountRequest) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(accounts.createAccount(Role.STAFF, accountRequest)));
  }

  @PutMapping("/{id}")
  public ResponseEntity<ApiResponse<AccountResponse>> update(
      @PathVariable @Positive Long id, @Valid @RequestBody AccountRequest accountRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(accounts.updateAccount(Role.STAFF, id, accountRequest)));
  }

  @RequestMapping(
      value = "/{id}/status",
      method = {RequestMethod.PUT, RequestMethod.PATCH})
  public ResponseEntity<ApiResponse<AccountResponse>> changeStatus(
      @PathVariable @Positive Long id, @RequestBody StatusUpdateRequest statusUpdateRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(accounts.updateAccountStatus(Role.STAFF, id, statusUpdateRequest)));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<ApiResponse<Void>> delete(@PathVariable @Positive Long id) {
    accounts.deleteAccount(Role.STAFF, id);
    return ResponseEntity.ok(ApiResponse.ok(null));
  }

  @PutMapping("/{id}/permissions")
  public ResponseEntity<ApiResponse<AccountResponse>> permissions(
      @PathVariable @Positive Long id, @Valid @RequestBody PermissionsRequest permissionsRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(accounts.updateStaffPermissions(id, permissionsRequest)));
  }

  @PostMapping("/{id}/password-reset")
  public ResponseEntity<ApiResponse<PasswordResetResponse>> resetPassword(
      @PathVariable @Positive Long id,
      @RequestBody(required = false) StatusUpdateRequest statusUpdateRequest) {
    String reason =
        statusUpdateRequest != null ? statusUpdateRequest.getReason() : "Admin reset password";
    return ResponseEntity.ok(ApiResponse.ok(accounts.resetStaffPassword(id, reason)));
  }
}
