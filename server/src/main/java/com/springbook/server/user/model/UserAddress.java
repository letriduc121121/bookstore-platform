package com.springbook.server.user.model;

import com.springbook.server.common.model.TimestampedEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "user_addresses")
public class UserAddress extends TimestampedEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;

  @Column(name = "recipient_name", nullable = false, length = 100)
  private String recipientName;

  @Column(nullable = false, length = 20)
  private String phone;

  @Column(name = "province_code", nullable = false, length = 20)
  private String provinceCode;

  @Column(name = "district_code", length = 20)
  private String districtCode;

  @Column(name = "ward_code", nullable = false, length = 20)
  private String wardCode;

  @Column(name = "address_line", nullable = false, length = 255)
  private String addressLine;

  @Column(name = "is_default", nullable = false)
  private boolean isDefault;

  @Builder
  public UserAddress(
      User user,
      String recipientName,
      String phone,
      String provinceCode,
      String districtCode,
      String wardCode,
      String addressLine,
      boolean isDefault) {
    this.user = user;
    this.recipientName = recipientName;
    this.phone = phone;
    this.provinceCode = provinceCode;
    this.districtCode = districtCode;
    this.wardCode = wardCode;
    this.addressLine = addressLine;
    this.isDefault = isDefault;
  }

  public void update(
      String recipientName,
      String phone,
      String provinceCode,
      String districtCode,
      String wardCode,
      String addressLine,
      boolean isDefault) {
    this.recipientName = recipientName;
    this.phone = phone;
    this.provinceCode = provinceCode;
    this.districtCode = districtCode;
    this.wardCode = wardCode;
    this.addressLine = addressLine;
    this.isDefault = isDefault;
  }

  public void setDefault(boolean isDefault) {
    this.isDefault = isDefault;
  }
}
