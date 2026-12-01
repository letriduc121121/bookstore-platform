package com.springbook.server.order.dto.request;

import com.springbook.server.payment.model.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutRequest {
  @NotBlank
  @Size(max = 100)
  private String receiverName;

  @NotBlank
  @Pattern(regexp = "[0-9+ ()-]{7,20}")
  private String phoneNumber;

  @Email
  @Size(max = 255)
  private String contactEmail;

  @NotBlank
  @Size(max = 500)
  private String shippingAddress;

  @Size(max = 500)
  private String note;

  private PaymentMethod paymentMethod;

  @Size(min = 1, max = 100)
  private List<@NotNull @Valid Item> items;

  public CheckoutRequest(
      String receiverName,
      String phoneNumber,
      String contactEmail,
      String shippingAddress,
      String note,
      List<Item> items) {
    this(receiverName, phoneNumber, contactEmail, shippingAddress, note, null, items);
  }

  @Data
  @NoArgsConstructor
  @AllArgsConstructor
  public static class Item {
    @NotNull @Positive private Long bookId;

    @NotNull
    @Min(1)
    @Max(999)
    private Integer quantity;
  }
}
