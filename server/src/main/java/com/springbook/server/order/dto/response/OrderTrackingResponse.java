package com.springbook.server.order.dto.response;

import com.springbook.server.order.model.OrderStatus;
import java.time.Instant;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class OrderTrackingResponse {
  private Long orderId;
  private OrderStatus status;
  private List<Event> history;

  @Getter
  @AllArgsConstructor
  public static class Event {
    private OrderStatus status;
    private Instant changedAt;
  }
}
