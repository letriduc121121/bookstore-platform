package com.springbook.server.user.model;

import com.springbook.server.common.model.TimestampedEntity;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "users")
public class User extends TimestampedEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "full_name", nullable = false, length = 100)
  private String fullName;

  @Column(nullable = false, unique = true, length = 255)
  private String email;

  @Column(name = "password_hash")
  private String passwordHash;

  @Column(name = "google_subject", unique = true)
  private String googleSubject;

  @Column(nullable = false)
  private boolean active = true;

  @Column(name = "deleted_at")
  private Instant deletedAt;

  @Column(name = "avatar_url", length = 500)
  private String avatarUrl;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(length = 10)
  private Gender gender;

  @Column(name = "date_of_birth")
  private LocalDate dateOfBirth;

  @Column(name = "loyalty_points", nullable = false)
  private long loyaltyPoints;

  @Column(name = "email_verified_at")
  private Instant emailVerifiedAt;

  @Column(name = "must_change_password", nullable = false)
  private boolean mustChangePassword;

  public enum Gender {
    MALE,
    FEMALE,
    OTHER
  }

  @ElementCollection
  @CollectionTable(name = "staff_permissions", joinColumns = @JoinColumn(name = "user_id"))
  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(name = "permission", length = 30, nullable = false)
  private Set<StaffPermission> permissions = new HashSet<>();

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 20)
  private Role role;

  @Column(length = 20)
  private String phone;

  @Builder
  public User(String fullName, String email, String passwordHash, Role role) {
    this.fullName = fullName;
    this.email = email;
    this.passwordHash = passwordHash;
    this.role = role;
  }

  public void updateProfile(String fullName, String phone) {
    this.fullName = fullName;
    this.phone = phone;
  }

  public void updateProfile(String fullName, String phone, String address) {
    updateProfile(fullName, phone);
  }

  public void setGoogleSubject(String googleSubject) {
    this.googleSubject = googleSubject;
  }

  public void changePassword(String passwordHash) {
    this.passwordHash = passwordHash;
  }

  public void updateAccount(String fullName, String email, String phone, boolean active) {
    updateProfile(fullName, phone);
    this.email = email;
    this.active = active;
  }

  public void updateAccount(
      String fullName, String email, String phone, String address, boolean active) {
    updateAccount(fullName, email, phone, active);
  }

  public void updatePersonalInfo(String avatarUrl, Gender gender, LocalDate dateOfBirth) {
    this.avatarUrl = avatarUrl;
    this.gender = gender;
    this.dateOfBirth = dateOfBirth;
  }

  public void markEmailVerified() {
    this.emailVerifiedAt = Instant.now();
  }

  public void requirePasswordChange() {
    this.mustChangePassword = true;
  }

  public void clearMustChangePassword() {
    this.mustChangePassword = false;
  }

  public void replacePermissions(Set<StaffPermission> permissions) {
    this.permissions.clear();
    this.permissions.addAll(permissions);
  }

  public void delete() {
    active = false;
    deletedAt = Instant.now();
  }
}
