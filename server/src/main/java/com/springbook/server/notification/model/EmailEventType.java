package com.springbook.server.notification.model;

public enum EmailEventType {
  ACCOUNT_CREATED,
  PASSWORD_RESET,
  ORDER_CREATED,
  ORDER_PAID,
  ORDER_CONFIRMED,
  ORDER_SHIPPING,
  ORDER_DELIVERED,
  ORDER_CANCELLED
}
