package com.springbook.server.user.service.impl;

import com.springbook.server.auth.repository.LoginSessionRepository;
import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.common.exception.*;
import com.springbook.server.common.security.PasswordPolicy;
import com.springbook.server.common.util.Pageables;
import com.springbook.server.common.util.TextUtil;
import com.springbook.server.order.dto.response.OrderResponse;
import com.springbook.server.order.mapper.OrderMapper;
import com.springbook.server.order.repository.OrderRepository;
import com.springbook.server.user.dto.request.AccountRequest;
import com.springbook.server.user.dto.request.PermissionsRequest;
import com.springbook.server.user.dto.request.StatusUpdateRequest;
import com.springbook.server.user.dto.response.AccountResponse;
import com.springbook.server.user.dto.response.PasswordResetResponse;
import com.springbook.server.user.mapper.UserMapper;
import com.springbook.server.user.model.*;
import com.springbook.server.user.repository.UserRepository;
import com.springbook.server.user.service.AccountService;
import java.security.SecureRandom;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Transactional(readOnly = true)
public class AccountServiceImpl implements AccountService {
  private final UserRepository users;
  private final PasswordEncoder passwords;
  private final LoginSessionRepository sessions;
  private final OrderRepository orders;
  private final OrderMapper orderMapper;
  private final UserMapper userMapper;
  private final SecureRandom random = new SecureRandom();

  public PageResponse<AccountResponse> listAccounts(
      Role role, String keyword, Boolean active, int page, int size) {
    return PageResponse.from(
        users
            .search(role, TextUtil.trimToEmpty(keyword), active, Pageables.descById(page, size))
            .map(userMapper::toAccountResponse));
  }

  public AccountResponse getAccount(Role role, Long id) {
    return userMapper.toAccountResponse(find(role, id));
  }

  @Transactional
  public AccountResponse createAccount(Role role, AccountRequest accountRequest) {
    validate(accountRequest, role, -1L);
    if (accountRequest.getPassword() == null || accountRequest.getPassword().isBlank()) {
      throw new AppException(ErrorCode.ACCOUNT_PASSWORD_REQUIRED);
    }
    PasswordPolicy.validate(accountRequest.getPassword());
    User user =
        User.builder()
            .fullName(accountRequest.getFullName().strip())
            .email(TextUtil.normalizeEmail(accountRequest.getEmail()))
            .passwordHash(passwords.encode(accountRequest.getPassword()))
            .role(role)
            .build();
    apply(user, accountRequest);
    return userMapper.toAccountResponse(users.saveAndFlush(user));
  }

  @Transactional
  public AccountResponse updateAccount(Role role, Long id, AccountRequest accountRequest) {
    User user = findForUpdate(role, id, "Tài khoản");
    validate(accountRequest, role, id);
    apply(user, accountRequest);
    if (accountRequest.getPassword() != null && !accountRequest.getPassword().isBlank()) {
      PasswordPolicy.validate(accountRequest.getPassword());
      user.changePassword(passwords.encode(accountRequest.getPassword()));
      sessions.deleteForUser(id);
    }
    if (!user.isActive()) {
      sessions.deleteForUser(id);
    }
    return userMapper.toAccountResponse(user);
  }

  @Transactional
  public AccountResponse updateAccountStatus(
      Role role, Long id, StatusUpdateRequest statusUpdateRequest) {
    User user = findForUpdate(role, id, "Tài khoản");
    boolean active = statusUpdateRequest != null && statusUpdateRequest.resolveActive();
    user.updateAccount(user.getFullName(), user.getEmail(), user.getPhone(), active);
    if (!active) {
      sessions.deleteForUser(id);
    }
    return userMapper.toAccountResponse(user);
  }

  @Transactional
  public AccountResponse updateStaffPermissions(Long id, PermissionsRequest permissionsRequest) {
    User user = findForUpdate(Role.STAFF, id, "Nhân viên");
    user.replacePermissions(permissionsRequest.getPermissions());
    return userMapper.toAccountResponse(user);
  }

  @Transactional
  public void deleteAccount(Role role, Long id) {
    User user = findForUpdate(role, id, "Tài khoản");
    user.delete();
    sessions.deleteForUser(id);
  }

  public PageResponse<OrderResponse> listCustomerOrders(Long customerId, int page, int size) {
    find(Role.CUSTOMER, customerId);
    return PageResponse.from(
        orders
            .findByUser_Id(customerId, Pageables.descById(page, size))
            .map(orderMapper::toOrderResponse));
  }

  @Transactional
  public PasswordResetResponse resetStaffPassword(Long staffId, String reason) {
    User user = findForUpdate(Role.STAFF, staffId, "Nhân viên");
    String tempPass = "Spring@" + (100000 + random.nextInt(900000));
    PasswordPolicy.validate(tempPass);
    user.changePassword(passwords.encode(tempPass));
    sessions.deleteForUser(staffId);
    return new PasswordResetResponse(tempPass, "Mật khẩu tạm đã được tạo thành công.");
  }

  private User find(Role role, Long id) {
    return users
        .findByIdAndRoleAndDeletedAtIsNull(id, role)
        .orElseThrow(() -> new ResourceNotFoundException("Tài khoản"));
  }

  private User findForUpdate(Role role, Long id, String resource) {
    return users
        .findForUpdate(id)
        .filter(user -> user.getRole() == role && user.getDeletedAt() == null)
        .orElseThrow(() -> new ResourceNotFoundException(resource));
  }

  private void apply(User user, AccountRequest request) {
    String phone = TextUtil.trimToNull(request.getPhone());
    String address = TextUtil.trimToNull(request.getAddress());
    boolean active = request.getActive() != null ? request.getActive() : user.isActive();
    user.updateAccount(
        request.getFullName().strip(),
        TextUtil.normalizeEmail(request.getEmail()),
        phone,
        address,
        active);
    if (user.getRole() == Role.STAFF && request.getPermissions() != null) {
      user.replacePermissions(request.getPermissions());
    }
  }

  private void validate(AccountRequest request, Role role, Long id) {
    if (role != Role.STAFF && role != Role.CUSTOMER) {
      throw new AppException(ErrorCode.INVALID_MANAGED_ROLE);
    }
    if (users.existsByEmailIgnoreCaseAndIdNot(TextUtil.normalizeEmail(request.getEmail()), id)) {
      throw new AppException(ErrorCode.EMAIL_ALREADY_USED);
    }
    if (role == Role.CUSTOMER
        && request.getPermissions() != null
        && !request.getPermissions().isEmpty()) {
      throw new AppException(ErrorCode.CUSTOMER_PERMISSIONS_NOT_ALLOWED);
    }
  }
}
