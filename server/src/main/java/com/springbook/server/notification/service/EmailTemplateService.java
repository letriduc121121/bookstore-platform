package com.springbook.server.notification.service;

import com.springbook.server.order.model.Order;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

/** Render các mẫu email bằng Thymeleaf. */
@Service
@RequiredArgsConstructor
public class EmailTemplateService {
  private final TemplateEngine templateEngine;

  public String renderOrderEmail(Order order, String heading, String introHtml) {
    Context context = new Context();
    context.setVariable("order", order);
    context.setVariable("heading", heading);
    context.setVariable("introHtml", introHtml);
    context.setVariable("statusLabel", EmailTemplateBuilder.statusLabel(order.getStatus()));
    return templateEngine.process("email/order", context);
  }
}
