package com.springbook.server.order.service.impl;

import com.springbook.server.cart.model.Cart;
import com.springbook.server.cart.repository.CartRepository;
import com.springbook.server.catalog.model.Book;
import com.springbook.server.catalog.repository.BookRepository;
import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.common.exception.*;
import com.springbook.server.common.util.Pageables;
import com.springbook.server.common.util.TextUtil;
import com.springbook.server.inventory.model.Inventory;
import com.springbook.server.inventory.model.InventoryTransaction;
import com.springbook.server.inventory.model.InventoryTransactionType;
import com.springbook.server.inventory.repository.InventoryRepository;
import com.springbook.server.inventory.repository.InventoryTransactionRepository;
import com.springbook.server.notification.service.EmailService;
import com.springbook.server.order.dto.request.CheckoutRequest;
import com.springbook.server.order.dto.response.OrderLookupResponse;
import com.springbook.server.order.dto.response.OrderResponse;
import com.springbook.server.order.dto.response.OrderTrackingResponse;
import com.springbook.server.order.mapper.OrderMapper;
import com.springbook.server.order.model.*;
import com.springbook.server.order.repository.OrderRepository;
import com.springbook.server.order.service.OrderCodeGenerator;
import com.springbook.server.order.service.OrderService;
import com.springbook.server.payment.model.Payment;
import com.springbook.server.payment.model.PaymentMethod;
import com.springbook.server.payment.model.PaymentStatus;
import com.springbook.server.payment.repository.PaymentRepository;
import com.springbook.server.user.model.Role;
import com.springbook.server.user.repository.UserRepository;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderServiceImpl implements OrderService {

  private final OrderRepository orders;
  private final CartRepository carts;
  private final BookRepository books;
  private final UserRepository users;
  private final InventoryRepository inventories;
  private final InventoryTransactionRepository transactions;
  private final PaymentRepository payments;
  private final EmailService emailService;
  private final OrderMapper orderMapper;

  @Transactional
  public OrderResponse checkoutOrder(Long userId, CheckoutRequest checkoutRequest) {
    var user =
        users.findForUpdate(userId).orElseThrow(() -> new ResourceNotFoundException("Người dùng"));
    Cart cart = carts.findByUser_Id(userId).orElse(null);

    Map<Long, Integer> quantities = resolveQuantities(checkoutRequest, cart);
    if (quantities.isEmpty()) throw new AppException(ErrorCode.EMPTY_CART);

    String orderCode = OrderCodeGenerator.nextOrderCode();
    String guestCode = (user.getRole() == Role.GUEST) ? OrderCodeGenerator.nextGuestCode() : null;
    String contactEmail =
        (checkoutRequest.getContactEmail() != null && !checkoutRequest.getContactEmail().isBlank())
            ? checkoutRequest.getContactEmail().trim()
            : user.getEmail();

    Order order =
        Order.builder()
            .user(user)
            .orderCode(orderCode)
            .guestCode(guestCode)
            .contactEmail(contactEmail)
            .receiverName(checkoutRequest.getReceiverName().strip())
            .phoneNumber(checkoutRequest.getPhoneNumber())
            .shippingAddress(checkoutRequest.getShippingAddress().strip())
            .note(checkoutRequest.getNote())
            .build();

    record DeductRecord(Inventory inv, int qty, int before) {}
    List<DeductRecord> deductions = new ArrayList<>();

    for (var entry : quantities.entrySet()) {
      if (entry.getValue() > 999) throw new AppException(ErrorCode.MAX_BOOK_QUANTITY_EXCEEDED);
      Long bookId = entry.getKey();
      int qty = entry.getValue();
      Book book =
          books
              .findByIdAndActiveTrue(bookId)
              .orElseThrow(() -> new ResourceNotFoundException("Sách"));

      // 1 book = 1 inventory record
      Inventory inv =
          inventories
              .findForUpdate(bookId)
              .orElseThrow(
                  () ->
                      new AppException(ErrorCode.BOOK_INVENTORY_NOT_INITIALIZED, book.getTitle()));

      if (inv.availableQuantity() < qty)
        throw new AppException(ErrorCode.BOOK_OUT_OF_STOCK, book.getTitle());

      int before = inv.deductDirect(qty);
      deductions.add(new DeductRecord(inv, qty, before));
      order.addItem(book, qty);
    }

    orders.saveAndFlush(order);

    for (DeductRecord rec : deductions) {
      saveInventoryTransaction(
          rec.inv(), InventoryTransactionType.SALE, -rec.qty(), rec.before(), order);
    }

    if (checkoutRequest.getPaymentMethod() == PaymentMethod.COD) {
      Payment codPayment =
          payments.saveAndFlush(new Payment(order, PaymentMethod.COD, PaymentStatus.PENDING));
      order.recordPayment(codPayment);
    }

    if (cart != null) {
      if (checkoutRequest.getItems() == null) cart.clear();
      else cart.getItems().removeIf(item -> quantities.containsKey(item.getBook().getId()));
    }
    emailService.sendOrderCreatedEmail(order);
    return orderMapper.toOrderResponse(order);
  }

  public PageResponse<OrderResponse> listUserOrders(Long userId, int page, int size) {
    return toOrderPage(orders.findByUser_Id(userId, pageable(page, size)));
  }

  public OrderResponse getUserOrder(Long userId, Long orderId) {
    return orderMapper.toOrderResponse(owned(userId, orderId));
  }

  public OrderResponse getUserOrderByCode(Long userId, String orderCode) {
    return orderMapper.toOrderResponse(ownedByCode(userId, orderCode));
  }

  public OrderTrackingResponse getOrderTracking(Long userId, Long orderId) {
    return orderMapper.toTrackingResponse(owned(userId, orderId));
  }

  public OrderTrackingResponse getOrderTrackingByCode(Long userId, String orderCode) {
    return orderMapper.toTrackingResponse(ownedByCode(userId, orderCode));
  }

  public OrderLookupResponse lookupPublicOrder(String orderCode, String contact) {
    Order order =
        orders
            .findByOrderCodeIgnoreCase(orderCode.strip())
            .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng"));
    String normalizedContact = contact.strip();
    boolean matchesEmail =
        order.getContactEmail() != null
            && order.getContactEmail().equalsIgnoreCase(normalizedContact);
    boolean matchesPhone =
        order.getPhoneNumber() != null
            && normalizePhone(order.getPhoneNumber()).equals(normalizePhone(normalizedContact));
    if (!matchesEmail && !matchesPhone) throw new ResourceNotFoundException("Đơn hàng");
    return orderMapper.toLookupResponse(order);
  }

  public PageResponse<OrderResponse> listStaffOrders(
      OrderStatus status, String keyword, int page, int size) {
    return toOrderPage(
        orders.searchForStaff(status, TextUtil.trimToEmpty(keyword), pageable(page, size)));
  }

  public OrderResponse getStaffOrder(Long orderId) {
    return orderMapper.toOrderResponse(
        orders.findById(orderId).orElseThrow(() -> new ResourceNotFoundException("Đơn hàng")));
  }

  @Transactional
  public OrderResponse cancelOrder(Long userId, Long orderId) {
    Order order = locked(orderId);
    if (order.getUser() == null || !order.getUser().getId().equals(userId))
      throw new ResourceNotFoundException("Đơn hàng");
    if (order.getUser().getRole() == Role.GUEST || order.getGuestCode() != null)
      throw new AppException(ErrorCode.GUEST_ORDER_CANNOT_SELF_CANCEL);
    if (order.getStatus() != OrderStatus.PENDING)
      throw new AppException(ErrorCode.ORDER_NOT_PENDING);
    restoreStock(order);
    failPendingPayments(order.getId());
    order.changeStatus(OrderStatus.CANCELLED);
    emailService.sendOrderStatusChangedEmail(order, OrderStatus.CANCELLED);
    return orderMapper.toOrderResponse(order);
  }

  @Transactional
  public OrderResponse updateOrderStatus(Long orderId, OrderStatus next) {
    Order order = locked(orderId);
    OrderStatus current = order.getStatus();
    boolean isCod =
        payments.existsByOrder_IdAndPaymentMethodAndStatusNot(
            orderId, PaymentMethod.COD, PaymentStatus.FAILED);
    if (!isValidTransition(current, next, isCod)) {
      throw new AppException(ErrorCode.INVALID_ORDER_STATUS_TRANSITION);
    }
    if (next == OrderStatus.CANCELLED) {
      restoreStock(order);
      failPendingPayments(orderId);
    } else if (next == OrderStatus.DELIVERED && isCod) {
      payments
          .findTopByOrder_IdAndPaymentMethodAndStatusOrderByIdDesc(
              orderId, PaymentMethod.COD, PaymentStatus.PENDING)
          .ifPresent(Payment::markSuccess);
    }
    order.changeStatus(next);
    emailService.sendOrderStatusChangedEmail(order, next);
    return orderMapper.toOrderResponse(order);
  }

  // ── private helpers ──────────────────────────────────────────────────────

  private void restoreStock(Order order) {
    // Tìm giao dịch SALE của đơn hàng để hoàn kho
    List<InventoryTransaction> saleTxs =
        transactions.findByOrderIdAndTypeOrderByIdAsc(order.getId(), InventoryTransactionType.SALE);

    if (!saleTxs.isEmpty()) {
      saleTxs.stream()
          .sorted(Comparator.comparing(tx -> tx.getInventory().getId()))
          .forEach(
              tx -> {
                Inventory inv =
                    inventories
                        .findForUpdate(tx.getInventory().getBook().getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Tồn kho"));
                returnStock(order, inv, -tx.getDelta());
              });
      return;
    }

    // Fallback: không có giao dịch SALE → hoàn kho theo order items
    order.getItems().stream()
        .sorted(Comparator.comparing(i -> i.getBook().getId()))
        .forEach(
            item -> {
              Inventory inv =
                  inventories
                      .findForUpdate(item.getBook().getId())
                      .orElseGet(
                          () ->
                              inventories.save(
                                  Inventory.builder()
                                      .book(item.getBook())
                                      .quantity(0)
                                      .minThreshold(5)
                                      .build()));
              returnStock(order, inv, item.getQuantity());
            });
  }

  private Map<Long, Integer> resolveQuantities(CheckoutRequest checkoutRequest, Cart cart) {
    Map<Long, Integer> quantities = new TreeMap<>();
    if (checkoutRequest.getItems() != null) {
      checkoutRequest
          .getItems()
          .forEach(item -> quantities.merge(item.getBookId(), item.getQuantity(), Integer::sum));
    } else if (cart != null) {
      cart.getItems().forEach(item -> quantities.put(item.getBook().getId(), item.getQuantity()));
    }
    return quantities;
  }

  private PageResponse<OrderResponse> toOrderPage(Page<Order> orderPage) {
    return PageResponse.from(orderPage.map(orderMapper::toOrderResponse));
  }

  private boolean isValidTransition(OrderStatus current, OrderStatus next, boolean codOrder) {
    return (current == OrderStatus.PENDING && codOrder && next == OrderStatus.CONFIRMED)
        || (current == OrderStatus.PENDING && codOrder && next == OrderStatus.SHIPPING)
        || (current == OrderStatus.PENDING && next == OrderStatus.CANCELLED)
        || (current == OrderStatus.PAID && next == OrderStatus.CONFIRMED)
        || (current == OrderStatus.PAID && next == OrderStatus.SHIPPING)
        || (current == OrderStatus.PAID && next == OrderStatus.CANCELLED)
        || (current == OrderStatus.CONFIRMED && next == OrderStatus.SHIPPING)
        || (current == OrderStatus.SHIPPING && next == OrderStatus.DELIVERED);
  }

  private void returnStock(Order order, Inventory inventory, int quantity) {
    int quantityBefore = inventory.returnStock(quantity);
    saveInventoryTransaction(
        inventory, InventoryTransactionType.CANCEL_RETURN, quantity, quantityBefore, order);
  }

  private void saveInventoryTransaction(
      Inventory inventory,
      InventoryTransactionType type,
      int delta,
      int quantityBefore,
      Order order) {
    String note =
        type == InventoryTransactionType.SALE
            ? "Xuất kho cho đơn hàng #" + order.getOrderCode()
            : "Hoàn kho đơn hàng #" + order.getOrderCode();
    transactions.save(
        InventoryTransaction.builder()
            .inventory(inventory)
            .type(type)
            .delta(delta)
            .qtyBefore(quantityBefore)
            .orderId(order.getId())
            .note(note)
            .createdBy(order.getUser())
            .build());
  }

  private void failPendingPayments(Long orderId) {
    payments.findByOrder_Id(orderId).stream()
        .filter(p -> p.getStatus() == PaymentStatus.PENDING)
        .forEach(Payment::markFailed);
  }

  private String normalizePhone(String phone) {
    return phone.replaceAll("[^0-9+]", "");
  }

  private Order owned(Long userId, Long orderId) {
    return orders
        .findByIdAndUser_Id(orderId, userId)
        .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng"));
  }

  private Order ownedByCode(Long userId, String orderCode) {
    return orders
        .findByOrderCodeAndUser_Id(orderCode, userId)
        .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng"));
  }

  private Order locked(Long id) {
    return orders.findForUpdate(id).orElseThrow(() -> new ResourceNotFoundException("Đơn hàng"));
  }

  private Pageable pageable(int page, int size) {
    return Pageables.descById(page, size);
  }
}
