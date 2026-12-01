package com.springbook.server.chat.service;

import com.springbook.server.chat.model.ChatConversation;
import com.springbook.server.common.exception.AppException;
import com.springbook.server.user.model.Role;
import com.springbook.server.user.model.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/** Quy tắc truy cập dùng chung cho khách hàng và nhân viên trong module chat. */
@Component
public class ChatAccessPolicy {
  public boolean isStaff(User user) {
    return user.getRole() == Role.STAFF || user.getRole() == Role.ADMIN;
  }

  public void assertCustomerCanAccess(ChatConversation conversation, Long userId) {
    if (!conversation.getCustomer().getId().equals(userId)) {
      throw new AppException(
          HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập cuộc hội thoại này");
    }
  }

  public void assertStaffCanAccess(ChatConversation conversation, User staff) {
    if (staff.getRole() == Role.ADMIN) return;
    if (staff.getRole() != Role.STAFF
        || conversation.getStaff() == null
        || !conversation.getStaff().getId().equals(staff.getId())) {
      throw new AppException(HttpStatus.FORBIDDEN, "Bạn chưa tiếp nhận cuộc hội thoại này");
    }
  }

  public void assertStaffCanClaim(ChatConversation conversation, User staff) {
    if (staff.getRole() != Role.STAFF && staff.getRole() != Role.ADMIN) {
      throw new AppException(
          HttpStatus.FORBIDDEN, "Chỉ nhân viên mới được tiếp nhận cuộc hội thoại");
    }
    if (conversation.getStaff() != null
        && !conversation.getStaff().getId().equals(staff.getId())
        && staff.getRole() != Role.ADMIN) {
      throw new AppException(
          HttpStatus.CONFLICT, "Cuộc hội thoại đã được nhân viên khác tiếp nhận");
    }
  }
}
