package com.springbook.server.user.controller;

import com.springbook.server.common.dto.*;
import com.springbook.server.order.dto.response.OrderResponse;
import com.springbook.server.user.dto.request.AccountRequest;
import com.springbook.server.user.dto.request.StatusUpdateRequest;
import com.springbook.server.user.dto.response.AccountResponse;
import com.springbook.server.user.model.Role;
import com.springbook.server.user.service.AccountService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/** API quản lý tài khoản khách hàng dành cho quản trị viên. */
@RestController
@RequestMapping("/api/v1/admin/customers")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class CustomerAdminController {
  private final AccountService accounts;

  @GetMapping
  public ResponseEntity<ApiResponse<PageResponse<AccountResponse>>> list(
      @RequestParam(defaultValue = "") String keyword,
      @RequestParam(required = false) String status,
      @RequestParam(required = false) Boolean active,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(
        ApiResponse.ok(accounts.listAccounts(Role.CUSTOMER, keyword, status, active, page, size)));
  }

  @GetMapping("/{id}")
  public ResponseEntity<ApiResponse<AccountResponse>> get(@PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(accounts.getAccount(Role.CUSTOMER, id)));
  }

  @GetMapping("/{id}/orders")
  public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> orders(
      @PathVariable @Positive Long id,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(ApiResponse.ok(accounts.listCustomerOrders(id, page, size)));
  }

  @PostMapping
  public ResponseEntity<ApiResponse<AccountResponse>> create(
      @Valid @RequestBody AccountRequest accountRequest) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(accounts.createAccount(Role.CUSTOMER, accountRequest)));
  }

  @PutMapping("/{id}")
  public ResponseEntity<ApiResponse<AccountResponse>> update(
      @PathVariable @Positive Long id, @Valid @RequestBody AccountRequest accountRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(accounts.updateAccount(Role.CUSTOMER, id, accountRequest)));
  }

  @RequestMapping(
      value = "/{id}/status",
      method = {RequestMethod.PUT, RequestMethod.PATCH})
  public ResponseEntity<ApiResponse<AccountResponse>> changeStatus(
      @PathVariable @Positive Long id, @RequestBody StatusUpdateRequest statusUpdateRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(accounts.updateAccountStatus(Role.CUSTOMER, id, statusUpdateRequest)));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<ApiResponse<Void>> delete(@PathVariable @Positive Long id) {
    accounts.deleteAccount(Role.CUSTOMER, id);
    return ResponseEntity.ok(ApiResponse.ok(null));
  }
}
