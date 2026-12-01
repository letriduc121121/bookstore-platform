package com.springbook.server.user.service.impl;

import com.springbook.server.common.exception.ResourceNotFoundException;
import com.springbook.server.user.dto.request.UserAddressRequest;
import com.springbook.server.user.dto.response.UserAddressResponse;
import com.springbook.server.user.mapper.UserMapper;
import com.springbook.server.user.model.User;
import com.springbook.server.user.model.UserAddress;
import com.springbook.server.user.repository.UserAddressRepository;
import com.springbook.server.user.repository.UserRepository;
import com.springbook.server.user.service.UserAddressService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserAddressServiceImpl implements UserAddressService {
  private final UserAddressRepository addressRepo;
  private final UserRepository userRepo;
  private final UserMapper userMapper;

  @Override
  @Transactional(readOnly = true)
  public List<UserAddressResponse> listUserAddresses(Long userId) {
    return addressRepo.findByUser_IdOrderByIsDefaultDescIdDesc(userId).stream()
        .map(userMapper::toAddressResponse)
        .toList();
  }

  @Override
  @Transactional(readOnly = true)
  public UserAddressResponse getUserAddress(Long userId, Long addressId) {
    return addressRepo
        .findByIdAndUser_Id(addressId, userId)
        .map(userMapper::toAddressResponse)
        .orElseThrow(() -> new ResourceNotFoundException("Địa chỉ"));
  }

  @Override
  @Transactional
  public UserAddressResponse createUserAddress(
      Long userId, UserAddressRequest userAddressRequest) {
    User user =
        userRepo.findById(userId).orElseThrow(() -> new ResourceNotFoundException("Người dùng"));

    List<UserAddress> existing = addressRepo.findByUser_IdOrderByIsDefaultDescIdDesc(userId);
    boolean shouldBeDefault =
        Boolean.TRUE.equals(userAddressRequest.getIsDefault()) || existing.isEmpty();

    if (shouldBeDefault) {
      clearDefaultAddresses(existing);
    }

    UserAddress address =
        UserAddress.builder()
            .user(user)
            .recipientName(userAddressRequest.getRecipientName().strip())
            .phone(userAddressRequest.getPhone().strip())
            .provinceCode(userAddressRequest.getProvinceCode().strip())
            .districtCode(trimNullable(userAddressRequest.getDistrictCode()))
            .wardCode(userAddressRequest.getWardCode().strip())
            .addressLine(userAddressRequest.getAddressLine().strip())
            .isDefault(shouldBeDefault)
            .build();

    return userMapper.toAddressResponse(addressRepo.save(address));
  }

  @Override
  @Transactional
  public UserAddressResponse updateUserAddress(
      Long userId, Long addressId, UserAddressRequest userAddressRequest) {
    UserAddress address = findOwnedAddress(userId, addressId);

    boolean shouldBeDefault = Boolean.TRUE.equals(userAddressRequest.getIsDefault());
    if (shouldBeDefault && !address.isDefault()) {
      List<UserAddress> existing = addressRepo.findByUser_IdOrderByIsDefaultDescIdDesc(userId);
      clearDefaultAddresses(existing);
    }

    address.update(
        userAddressRequest.getRecipientName().strip(),
        userAddressRequest.getPhone().strip(),
        userAddressRequest.getProvinceCode().strip(),
        trimNullable(userAddressRequest.getDistrictCode()),
        userAddressRequest.getWardCode().strip(),
        userAddressRequest.getAddressLine().strip(),
        shouldBeDefault || address.isDefault());

    return userMapper.toAddressResponse(addressRepo.save(address));
  }

  @Override
  @Transactional
  public void deleteUserAddress(Long userId, Long addressId) {
    UserAddress address = findOwnedAddress(userId, addressId);

    boolean wasDefault = address.isDefault();
    addressRepo.delete(address);

    if (wasDefault) {
      List<UserAddress> remaining = addressRepo.findByUser_IdOrderByIsDefaultDescIdDesc(userId);
      if (!remaining.isEmpty()) {
        UserAddress newDefault = remaining.get(0);
        newDefault.setDefault(true);
        addressRepo.save(newDefault);
      }
    }
  }

  @Override
  @Transactional
  public UserAddressResponse setDefaultUserAddress(Long userId, Long addressId) {
    UserAddress address = findOwnedAddress(userId, addressId);

    List<UserAddress> existing = addressRepo.findByUser_IdOrderByIsDefaultDescIdDesc(userId);
    clearDefaultAddresses(existing);
    address.setDefault(true);
    return userMapper.toAddressResponse(addressRepo.save(address));
  }

  private UserAddress findOwnedAddress(Long userId, Long addressId) {
    return addressRepo
        .findByIdAndUser_Id(addressId, userId)
        .orElseThrow(() -> new ResourceNotFoundException("Địa chỉ"));
  }

  private void clearDefaultAddresses(List<UserAddress> addresses) {
    addresses.forEach(address -> address.setDefault(false));
    addressRepo.saveAll(addresses);
  }

  private String trimNullable(String value) {
    return value == null ? null : value.strip();
  }
}
