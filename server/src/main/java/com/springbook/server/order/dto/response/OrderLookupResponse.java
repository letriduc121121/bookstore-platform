package com.springbook.server.order.dto.response;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class OrderLookupResponse {
  private OrderResponse order;
  private List<OrderTrackingResponse.Event> history;
}
