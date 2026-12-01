package com.springbook.server.user.service;

import com.springbook.server.user.dto.request.UserAddressRequest;
import com.springbook.server.user.dto.response.UserAddressResponse;
import java.util.List;

public interface UserAddressService {
  List<UserAddressResponse> listUserAddresses(Long userId);

  UserAddressResponse getUserAddress(Long userId, Long addressId);

  UserAddressResponse createUserAddress(Long userId, UserAddressRequest userAddressRequest);

  UserAddressResponse updateUserAddress(
      Long userId, Long addressId, UserAddressRequest userAddressRequest);

  void deleteUserAddress(Long userId, Long addressId);

  UserAddressResponse setDefaultUserAddress(Long userId, Long addressId);
}
