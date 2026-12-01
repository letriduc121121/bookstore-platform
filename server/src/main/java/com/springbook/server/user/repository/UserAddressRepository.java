package com.springbook.server.user.repository;

import com.springbook.server.user.model.UserAddress;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAddressRepository extends JpaRepository<UserAddress, Long> {
  List<UserAddress> findByUser_IdOrderByIsDefaultDescIdDesc(Long userId);

  List<UserAddress> findByUser_IdOrderByIdDesc(Long userId);

  Optional<UserAddress> findByIdAndUser_Id(Long id, Long userId);

  Optional<UserAddress> findByUser_IdAndIsDefaultTrue(Long userId);
}
