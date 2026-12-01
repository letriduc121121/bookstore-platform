package com.springbook.server.user.service;

import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.order.dto.response.OrderResponse;
import com.springbook.server.user.dto.request.AccountRequest;
import com.springbook.server.user.dto.request.PermissionsRequest;
import com.springbook.server.user.dto.request.StatusUpdateRequest;
import com.springbook.server.user.dto.response.AccountResponse;
import com.springbook.server.user.dto.response.PasswordResetResponse;
import com.springbook.server.user.model.Role;

public interface AccountService {
  PageResponse<AccountResponse> listAccounts(
      Role role, String keyword, Boolean active, int page, int size);

  default PageResponse<AccountResponse> listAccounts(
      Role role, String keyword, String status, Boolean active, int page, int size) {
    return listAccounts(role, keyword, resolveActiveFilter(active, status), page, size);
  }

  private static Boolean resolveActiveFilter(Boolean active, String status) {
    if (active != null || status == null || status.isBlank()) return active;
    if ("ACTIVE".equalsIgnoreCase(status)) return true;
    if ("LOCKED".equalsIgnoreCase(status) || "INACTIVE".equalsIgnoreCase(status)) return false;
    return null;
  }

  AccountResponse getAccount(Role role, Long id);

  AccountResponse createAccount(Role role, AccountRequest accountRequest);

  AccountResponse updateAccount(Role role, Long id, AccountRequest accountRequest);

  AccountResponse updateAccountStatus(
      Role role, Long id, StatusUpdateRequest statusUpdateRequest);

  AccountResponse updateStaffPermissions(Long id, PermissionsRequest permissionsRequest);

  void deleteAccount(Role role, Long id);

  PageResponse<OrderResponse> listCustomerOrders(Long customerId, int page, int size);

  PasswordResetResponse resetStaffPassword(Long staffId, String reason);
}
