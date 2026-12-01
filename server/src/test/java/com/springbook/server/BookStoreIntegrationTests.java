package com.springbook.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.springbook.server.auth.security.GoogleTokenVerifier;
import com.springbook.server.catalog.model.*;
import com.springbook.server.catalog.repository.*;
import com.springbook.server.common.exception.AppException;
import com.springbook.server.common.security.JwtTokenService;
import com.springbook.server.inventory.model.Inventory;
import com.springbook.server.inventory.repository.InventoryRepository;
import com.springbook.server.order.dto.request.CheckoutRequest;
import com.springbook.server.order.service.OrderService;
import com.springbook.server.user.model.*;
import com.springbook.server.user.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.*;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BookStoreIntegrationTests {
  @Autowired MockMvc mvc;
  @Autowired ObjectMapper json;
  @Autowired JdbcTemplate jdbc;
  @Autowired UserRepository users;
  @Autowired CategoryRepository categories;
  @Autowired BookRepository books;
  @Autowired InventoryRepository inventories;
  @Autowired JwtTokenService tokens;
  @Autowired PasswordEncoder passwords;
  @Autowired OrderService orders;
  @MockitoBean GoogleTokenVerifier googleTokens;

  User customer;
  User anotherCustomer;
  String customerToken;
  String otherToken;
  String staffToken;
  String adminToken;
  Long bookId;
  Long categoryId;

  @BeforeEach
  void prepare() {
    for (String table :
        List.of(
            "login_sessions",
            "user_addresses",
            "staff_permissions",
            "book_extra_categories",
            "book_images",
            "email_messages",
            "password_reset_tokens",
            "payments",
            "order_status_history",
            "order_items",
            "orders",
            "cart_items",
            "carts",
            "inventory_transactions",
            "inventories",
            "books",
            "categories",
            "users")) {
      jdbc.update("delete from " + table);
    }
    String hash = passwords.encode("Password123");
    customer = users.save(new User("Customer", "customer@example.com", hash, Role.CUSTOMER));
    anotherCustomer = users.save(new User("Other", "other@example.com", hash, Role.CUSTOMER));
    customerToken = tokens.issue(customer).value();
    otherToken = tokens.issue(anotherCustomer).value();
    User staff = new User("Staff", "staff@example.com", hash, Role.STAFF);
    staff.replacePermissions(Set.of(StaffPermission.CATALOG_MANAGE, StaffPermission.ORDER_MANAGE));
    staffToken = tokens.issue(users.save(staff)).value();
    adminToken =
        tokens.issue(users.save(new User("Admin", "admin@example.com", hash, Role.ADMIN))).value();
    Category category = categories.save(new Category("Books", "General", true));
    categoryId = category.getId();
    Book initialBook =
        new Book("Clean Code", "Robert Martin", "Book", new BigDecimal("86000.00"), null);
    initialBook.updatePresentation(null, List.of(), Set.of(category));
    Book savedBook = books.save(initialBook);
    bookId = savedBook.getId();
    inventories.save(new Inventory(savedBook, 5, 1));
  }

  @Test
  void loginRegisterAndProfileUseNewEnvelope() throws Exception {
    mvc.perform(
            post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"customer@example.com\",\"password\":\"wrong\"}"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.success").value(false));
    mvc.perform(
            post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"customer@example.com\",\"password\":\"Password123\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.user.role").value("CUSTOMER"))
        .andExpect(jsonPath("$.data.accessToken").isString());
    mvc.perform(
            post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"fullName\":\"New"
                        + " User\",\"email\":\"new@example.com\",\"password\":\"Password123\",\"role\":\"ADMIN\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.user.role").value("CUSTOMER"));
    mvc.perform(
            put("/api/v1/users/me")
                .header("Authorization", bearer(customerToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"fullName\":\"Updated\",\"phone\":\"0901234567\",\"address\":\"Hanoi\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.fullName").value("Updated"));
  }

  @Test
  void staffWithPermissionAndAdminCanManageCatalog() throws Exception {
    String body = "{\"name\":\"New Category\"}";
    mvc.perform(get("/api/v1/books"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.content[0].title").value("Clean Code"))
        .andExpect(jsonPath("$.data.totalElements").value(1));
    mvc.perform(post("/api/v1/categories").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isUnauthorized());
    for (String token : List.of(customerToken)) {
      mvc.perform(
              post("/api/v1/categories")
                  .header("Authorization", bearer(token))
                  .contentType(MediaType.APPLICATION_JSON)
                  .content(body))
          .andExpect(status().isForbidden());
    }
    mvc.perform(
            post("/api/v1/categories")
                .header("Authorization", bearer(staffToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
        .andExpect(status().isCreated());
    mvc.perform(
            post("/api/v1/categories")
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Admin Category\"}"))
        .andExpect(status().isCreated());
    mvc.perform(delete("/api/v1/books/" + bookId).header("Authorization", bearer(staffToken)))
        .andExpect(status().isOk());
    mvc.perform(get("/api/v1/books/" + bookId)).andExpect(status().isNotFound());
    mvc.perform(
            delete("/api/v1/categories/" + categoryId).header("Authorization", bearer(staffToken)))
        .andExpect(status().isOk());
  }

  @Test
  void guestAndStaffCannotUseCustomerCartButAdminCan() throws Exception {
    mvc.perform(get("/api/v1/cart")).andExpect(status().isUnauthorized());
    for (String token : List.of(staffToken)) {
      mvc.perform(get("/api/v1/cart").header("Authorization", bearer(token)))
          .andExpect(status().isForbidden());
    }
    mvc.perform(get("/api/v1/cart").header("Authorization", bearer(adminToken)))
        .andExpect(status().isOk());
  }

  @Test
  void cartAddsUpdatesByItemIdAndChecksOwnershipAndStock() throws Exception {
    addCart(customerToken, 2)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalAmount").value(172000));
    var result =
        addCart(customerToken, 1)
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalQuantity").value(3))
            .andReturn();
    long itemId =
        json.readTree(result.getResponse().getContentAsString()).at("/data/items/0/id").asLong();
    addCart(customerToken, 3).andExpect(status().isConflict());
    mvc.perform(
            put("/api/v1/cart/items/" + itemId)
                .header("Authorization", bearer(otherToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"quantity\":1}"))
        .andExpect(status().isNotFound());
    mvc.perform(
            put("/api/v1/cart/items/" + itemId)
                .header("Authorization", bearer(customerToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"quantity\":1}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalQuantity").value(1));
    mvc.perform(
            delete("/api/v1/cart/items/" + itemId).header("Authorization", bearer(customerToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.items").isEmpty());
    assertThat(inventories.sumAvailableByBookId(bookId)).isEqualTo(5);
  }

  @Test
  void validationReturns400InsteadOf500() throws Exception {
    addCart(customerToken, 0).andExpect(status().isBadRequest());
    mvc.perform(get("/api/v1/books?page=-1")).andExpect(status().isBadRequest());
    mvc.perform(get("/api/v1/books?size=1000")).andExpect(status().isBadRequest());
    mvc.perform(get("/api/v1/books/not-a-number")).andExpect(status().isBadRequest());
    mvc.perform(
            post("/api/v1/orders")
                .header("Authorization", bearer(customerToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"items\":[null]}"))
        .andExpect(status().isBadRequest());
  }

  @Test
  void checkoutPaymentDeliveryAndTrackingWorkTogether() throws Exception {
    addCart(customerToken, 2).andExpect(status().isOk());
    long orderId = checkout(customerToken);
    assertThat(inventories.sumAvailableByBookId(bookId)).isEqualTo(3);
    mvc.perform(get("/api/v1/cart").header("Authorization", bearer(customerToken)))
        .andExpect(jsonPath("$.data.items").isEmpty());
    updateStatus(orderId, "SHIPPING").andExpect(status().isConflict());
    pay(customerToken, orderId, "FAILED").andExpect(status().isCreated());
    mvc.perform(get("/api/v1/orders/" + orderId).header("Authorization", bearer(customerToken)))
        .andExpect(jsonPath("$.data.status").value("PENDING"));
    pay(customerToken, orderId, "SUCCESS").andExpect(status().isCreated());
    pay(customerToken, orderId, "SUCCESS").andExpect(status().isConflict());
    updateStatus(orderId, "SHIPPING").andExpect(status().isOk());
    updateStatus(orderId, "DELIVERED").andExpect(status().isOk());
    mvc.perform(
            get("/api/v1/orders/" + orderId + "/tracking")
                .header("Authorization", bearer(customerToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.history.length()").value(4))
        .andExpect(jsonPath("$.data.status").value("DELIVERED"));
    assertThat(
            jdbc.queryForObject(
                "select count(*) from payments where status = 'SUCCESS'", Integer.class))
        .isEqualTo(1);
    mvc.perform(get("/api/v1/staff/orders").header("Authorization", bearer(staffToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalElements").value(1));
    mvc.perform(get("/api/v1/staff/orders/" + orderId).header("Authorization", bearer(staffToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.id").value(orderId))
        .andExpect(jsonPath("$.data.paymentMethod").value("MOCK_BANKING"))
        .andExpect(jsonPath("$.data.paymentStatus").value("SUCCESS"));
    mvc.perform(
            get("/api/v1/staff/orders/" + orderId).header("Authorization", bearer(customerToken)))
        .andExpect(status().isForbidden());
  }

  @Test
  void customerCannotAccessAnotherCustomersOrderOrPayForIt() throws Exception {
    addCart(customerToken, 1);
    long orderId = checkout(customerToken);
    for (String suffix : List.of("", "/tracking")) {
      mvc.perform(
              get("/api/v1/orders/" + orderId + suffix).header("Authorization", bearer(otherToken)))
          .andExpect(status().isNotFound());
    }
    pay(otherToken, orderId, "SUCCESS").andExpect(status().isNotFound());
    mvc.perform(
            put("/api/v1/orders/" + orderId + "/cancel")
                .header("Authorization", bearer(otherToken)))
        .andExpect(status().isNotFound());
    mvc.perform(
            put("/api/v1/orders/" + orderId + "/status")
                .header("Authorization", bearer(customerToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"SHIPPING\"}"))
        .andExpect(status().isForbidden());
  }

  @Test
  void cancellationReturnsStockExactlyOnce() throws Exception {
    addCart(customerToken, 2);
    long id = checkout(customerToken);
    mvc.perform(
            put("/api/v1/orders/" + id + "/cancel").header("Authorization", bearer(customerToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.status").value("CANCELLED"));
    mvc.perform(
            put("/api/v1/orders/" + id + "/cancel").header("Authorization", bearer(customerToken)))
        .andExpect(status().isConflict());
    pay(customerToken, id, "SUCCESS").andExpect(status().isConflict());
    assertThat(inventories.sumAvailableByBookId(bookId)).isEqualTo(5);
    assertThat(
            jdbc.queryForObject(
                "select quantity from inventories where book_id = ?", Integer.class, bookId))
        .isEqualTo(5);
    assertThat(
            jdbc.queryForObject(
                "select count(*) from inventory_transactions where type = 'SALE' and reference_id ="
                    + " ? and delta = -2 and note like 'Xuất kho cho đơn hàng #%'",
                Integer.class, id))
        .isEqualTo(1);
    assertThat(
            jdbc.queryForObject(
                "select count(*) from inventory_transactions where type = 'CANCEL_RETURN' and"
                    + " reference_id = ? and delta = 2 and note like 'Hoàn kho%'",
                Integer.class, id))
        .isEqualTo(1);
  }

  @Test
  void failedCheckoutRollsBackStockAndKeepsCart() throws Exception {
    addCart(customerToken, 3);
    jdbc.update("update inventories set quantity = 1 where book_id = ?", bookId);
    mvc.perform(
            post("/api/v1/orders")
                .header("Authorization", bearer(customerToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(checkoutBody()))
        .andExpect(status().isConflict());
    assertThat(jdbc.queryForObject("select count(*) from orders", Integer.class)).isZero();
    assertThat(inventories.sumAvailableByBookId(bookId)).isEqualTo(1);
    mvc.perform(get("/api/v1/cart").header("Authorization", bearer(customerToken)))
        .andExpect(jsonPath("$.data.totalQuantity").value(3))
        .andExpect(jsonPath("$.data.items[0].available").value(false));
  }

  @Test
  void directPurchaseUsesServerPriceAndPreservesSnapshot() throws Exception {
    String body =
        checkoutBody()
            .replace(
                "}", ",\"items\":[{\"bookId\":" + bookId + ",\"quantity\":1}],\"totalAmount\":1}");
    var result =
        mvc.perform(
                post("/api/v1/orders")
                    .header("Authorization", bearer(customerToken))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.totalAmount").value(86000))
            .andReturn();
    long id = json.readTree(result.getResponse().getContentAsString()).at("/data/id").asLong();
    jdbc.update("update books set price = 99000, title = 'Changed' where id = ?", bookId);
    mvc.perform(get("/api/v1/orders/" + id).header("Authorization", bearer(customerToken)))
        .andExpect(jsonPath("$.data.items[0].title").value("Clean Code"))
        .andExpect(jsonPath("$.data.items[0].unitPrice").value(86000));
  }

  @Test
  void simultaneousPurchasesCannotOversell() throws Exception {
    jdbc.update("update inventories set quantity = 1 where book_id = ?", bookId);
    var request =
        new CheckoutRequest(
            "Buyer",
            "0901234567",
            "buyer@example.com",
            "Hanoi",
            null,
            List.of(new CheckoutRequest.Item(bookId, 1)));
    CountDownLatch start = new CountDownLatch(1);
    try (var pool = Executors.newFixedThreadPool(2)) {
      Callable<Boolean> first = () -> buyAfter(start, customer.getId(), request);
      Callable<Boolean> second = () -> buyAfter(start, anotherCustomer.getId(), request);
      Future<Boolean> a = pool.submit(first);
      Future<Boolean> b = pool.submit(second);
      start.countDown();
      assertThat(List.of(a.get(15, TimeUnit.SECONDS), b.get(15, TimeUnit.SECONDS)))
          .containsExactlyInAnyOrder(true, false);
    }
    assertThat(inventories.sumAvailableByBookId(bookId)).isZero();
    assertThat(jdbc.queryForObject("select count(*) from orders", Integer.class)).isEqualTo(1);
  }

  @Test
  void jwtAuthenticationUsesCurrentAccountRole() throws Exception {
    jdbc.update("update users set role = 'STAFF' where id = ?", customer.getId());
    mvc.perform(get("/api/v1/cart").header("Authorization", bearer(customerToken)))
        .andExpect(status().isForbidden());
    mvc.perform(get("/api/v1/cart").header("Authorization", "Bearer invalid"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.success").value(false));
  }

  @Test
  void logoutRevokesOnlyCurrentSessionAndPasswordChangeRevokesAllSessions() throws Exception {
    String secondToken = tokens.issue(customer).value();
    mvc.perform(post("/api/v1/auth/logout").header("Authorization", bearer(customerToken)))
        .andExpect(status().isOk());
    mvc.perform(get("/api/v1/users/me").header("Authorization", bearer(customerToken)))
        .andExpect(status().isUnauthorized());
    mvc.perform(get("/api/v1/users/me").header("Authorization", bearer(secondToken)))
        .andExpect(status().isOk());
    mvc.perform(
            put("/api/v1/users/me/password")
                .header("Authorization", bearer(secondToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"currentPassword\":\"wrong\",\"newPassword\":\"Changed123\"}"))
        .andExpect(status().isBadRequest());
    mvc.perform(
            put("/api/v1/users/me/password")
                .header("Authorization", bearer(secondToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"currentPassword\":\"Password123\",\"newPassword\":\"Changed123\"}"))
        .andExpect(status().isOk());
    mvc.perform(get("/api/v1/users/me").header("Authorization", bearer(secondToken)))
        .andExpect(status().isUnauthorized());
    mvc.perform(
            post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"customer@example.com\",\"password\":\"Changed123\"}"))
        .andExpect(status().isOk());
  }

  @Test
  void adminCrudStaffAndPermissionsTakeEffectImmediately() throws Exception {
    String body =
        "{\"fullName\":\"Staff 2\",\"email\":\"staff2@example.com\","
            + "\"password\":\"Password123\",\"active\":true,\"permissions\":[\"CATALOG_MANAGE\"]}";
    mvc.perform(
            post("/api/v1/admin/staff")
                .header("Authorization", bearer(customerToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
        .andExpect(status().isForbidden());
    var created =
        mvc.perform(
                post("/api/v1/admin/staff")
                    .header("Authorization", bearer(adminToken))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.role").value("STAFF"))
            .andReturn();
    long id = json.readTree(created.getResponse().getContentAsString()).at("/data/id").asLong();
    String token = tokens.issue(users.findById(id).orElseThrow()).value();
    mvc.perform(
            post("/api/v1/categories")
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Allowed\"}"))
        .andExpect(status().isCreated());
    mvc.perform(get("/api/v1/staff/orders").header("Authorization", bearer(token)))
        .andExpect(status().isForbidden());
    mvc.perform(
            put("/api/v1/admin/staff/" + id + "/permissions")
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"permissions\":[]}"))
        .andExpect(status().isOk());
    mvc.perform(
            post("/api/v1/categories")
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Denied\"}"))
        .andExpect(status().isForbidden());
    mvc.perform(get("/api/v1/admin/staff").header("Authorization", bearer(adminToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalElements").value(2));
    mvc.perform(delete("/api/v1/admin/staff/" + id).header("Authorization", bearer(adminToken)))
        .andExpect(status().isOk());
    mvc.perform(get("/api/v1/users/me").header("Authorization", bearer(token)))
        .andExpect(status().isUnauthorized());
    assertThat(users.findById(id).orElseThrow().getDeletedAt()).isNotNull();
  }

  @Test
  void adminCrudCustomerPreservesOrdersAndCannotPromoteRoles() throws Exception {
    String body =
        "{\"fullName\":\"Created Customer\",\"email\":\"created@example.com\","
            + "\"password\":\"Password123\",\"active\":true,\"role\":\"ADMIN\"}";
    mvc.perform(
            post("/api/v1/admin/customers")
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.role").value("CUSTOMER"));
    addCart(customerToken, 1);
    long orderId = checkout(customerToken);
    mvc.perform(
            put("/api/v1/admin/customers/" + customer.getId())
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"fullName\":\"Edited\",\"email\":\"customer@example.com\",\"phone\":\"0901111111\",\"active\":true}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.fullName").value("Edited"));
    mvc.perform(
            get("/api/v1/admin/staff/" + customer.getId())
                .header("Authorization", bearer(adminToken)))
        .andExpect(status().isNotFound());
    mvc.perform(
            delete("/api/v1/admin/customers/" + customer.getId())
                .header("Authorization", bearer(adminToken)))
        .andExpect(status().isOk());
    mvc.perform(get("/api/v1/orders/" + orderId).header("Authorization", bearer(customerToken)))
        .andExpect(status().isUnauthorized());
    assertThat(
            jdbc.queryForObject("select count(*) from orders where id = ?", Integer.class, orderId))
        .isEqualTo(1);
    mvc.perform(
            get("/api/v1/admin/customers/" + customer.getId())
                .header("Authorization", bearer(adminToken)))
        .andExpect(status().isNotFound());
    mvc.perform(get("/api/v1/users/me").header("Authorization", bearer(adminToken)))
        .andExpect(status().isOk());
  }

  @Test
  void googleLoginUsesVerifiedSubjectAndNeverAutoLinksExistingEmail() throws Exception {
    when(googleTokens.verify("valid-token"))
        .thenReturn(
            new GoogleTokenVerifier.Identity("google-123", "google@example.com", "Google User"));
    var first =
        mvc.perform(
                post("/api/v1/auth/google")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"idToken\":\"valid-token\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.user.role").value("CUSTOMER"))
            .andExpect(jsonPath("$.data.user.hasPassword").value(false))
            .andReturn();
    long id = json.readTree(first.getResponse().getContentAsString()).at("/data/user/id").asLong();
    mvc.perform(
            post("/api/v1/auth/google")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"idToken\":\"valid-token\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.user.id").value(id));
    when(googleTokens.verify("collision"))
        .thenReturn(
            new GoogleTokenVerifier.Identity(
                "different-subject", "customer@example.com", "Collision"));
    mvc.perform(
            post("/api/v1/auth/google")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"idToken\":\"collision\"}"))
        .andExpect(status().isConflict());
    jdbc.update("update users set active = false where id = ?", id);
    mvc.perform(
            post("/api/v1/auth/google")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"idToken\":\"valid-token\"}"))
        .andExpect(status().isForbidden());
  }

  @Test
  void richBookFieldsFiltersAndSoftDeletedCategories() throws Exception {
    Category extra = categories.save(new Category("Extra", null, true));
    String body =
        "{\"sku\":\"BOOK-002\",\"title\":\"Second Book\",\"authorName\":\"Main Author,"
            + " Another Author\",\"price\":50000,\"categoryIds\":["
            + categoryId
            + ","
            + extra.getId()
            + "],\"publisherName\":\"Publisher\",\"publishedYear\":2025,\"pageCount\":200,"
            + "\"language\":\"vi\",\"oldPrice\":60000,\"images\":[\"https://example.com/a.png\"]}";
    var created =
        mvc.perform(
                post("/api/v1/books")
                    .header("Authorization", bearer(staffToken))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.stock").value(0))
            .andExpect(jsonPath("$.data.publisherName").value("Publisher"))
            .andExpect(jsonPath("$.data.images.length()").value(1))
            .andExpect(jsonPath("$.data.categories.length()").value(2))
            .andExpect(jsonPath("$.data.categoryIds.length()").value(2))
            .andExpect(jsonPath("$.data.authorName").value("Main Author, Another Author"))
            .andExpect(jsonPath("$.data.extraAuthorNames").doesNotExist())
            .andReturn();
    long id = json.readTree(created.getResponse().getContentAsString()).at("/data/id").asLong();
    assertThat(inventories.findByBook_Id(id)).isPresent();
    jdbc.update("update inventories set quantity = 2, min_threshold = 1 where book_id = ?", id);
    jdbc.update("update books set average_rating = 4.5, rating_count = 2 where id = ?", id);
    mvc.perform(
            get(
                "/api/v1/books?keyword=Another&minPrice=40000&maxPrice=60000&minRating=4&inStock=true&sort=rating_desc"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalElements").value(1))
        .andExpect(jsonPath("$.data.content[0].id").value(id));
    mvc.perform(get("/api/v1/books?sort=price_asc"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.content[0].id").value(id));
    mvc.perform(get("/api/v1/books?categoryId=" + extra.getId()))
        .andExpect(jsonPath("$.data.totalElements").value(1));
    mvc.perform(get("/api/v1/books?minPrice=100&maxPrice=1")).andExpect(status().isBadRequest());
    mvc.perform(get("/api/v1/books?sort=unsafe")).andExpect(status().isBadRequest());
    mvc.perform(
            post("/api/v1/books")
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
        .andExpect(status().isConflict());
    String updatedBody = body.replace("Main Author, Another Author", "Updated Author, Coauthor");
    mvc.perform(
            put("/api/v1/books/" + id)
                .header("Authorization", bearer(staffToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(updatedBody))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.authorName").value("Updated Author, Coauthor"))
        .andExpect(jsonPath("$.data.extraAuthorNames").doesNotExist());
    mvc.perform(get("/api/v1/books?keyword=Coauthor"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.content[0].id").value(id));
    mvc.perform(get("/api/v1/books?keyword=Another"))
        .andExpect(jsonPath("$.data.totalElements").value(0));
    assertThat(books.findById(id).orElseThrow().getAuthorName())
        .isEqualTo("Updated Author, Coauthor");
    mvc.perform(
            delete("/api/v1/categories/" + extra.getId())
                .header("Authorization", bearer(adminToken)))
        .andExpect(status().isOk());
    assertThat(categories.findById(extra.getId()).orElseThrow().getDeletedAt()).isNotNull();
    mvc.perform(get("/api/v1/books?categoryId=" + extra.getId()))
        .andExpect(jsonPath("$.data.totalElements").value(0));
    mvc.perform(
            put("/api/v1/books/" + id)
                .header("Authorization", bearer(staffToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
        .andExpect(status().isNotFound());
  }

  @Test
  void mediaEndpointRequiresLoginAndRejectsFakeImageContent() throws Exception {
    var file =
        new org.springframework.mock.web.MockMultipartFile(
            "file", "fake.png", "image/png", "not a real image file".getBytes());
    mvc.perform(multipart("/api/v1/media/upload").file(file)).andExpect(status().isUnauthorized());
    mvc.perform(
            multipart("/api/v1/media/upload")
                .file(file)
                .header("Authorization", bearer(adminToken)))
        .andExpect(status().isUnsupportedMediaType());
  }

  @Test
  void codOrderWorkflowAndGuestJwtFlowWorkEndToEnd() throws Exception {
    // Legacy X-Guest-Token cart route is removed
    mvc.perform(get("/api/v1/guest/cart").header("X-Guest-Token", "abc"))
        .andExpect(status().isUnauthorized());

    // Guest obtains Role.GUEST JWT, adds to cart, checks out with COD
    var guestRes =
        mvc.perform(post("/api/v1/auth/guest")).andExpect(status().isCreated()).andReturn();
    String guestToken =
        json.readTree(guestRes.getResponse().getContentAsString()).at("/data/accessToken").asText();

    addCart(guestToken, 2).andExpect(status().isOk());

    String codBody =
        "{\"receiverName\":\"Guest Buyer\",\"phoneNumber\":\"0901234567\","
            + "\"contactEmail\":\"guest@example.com\",\"shippingAddress\":\"Hanoi\","
            + "\"paymentMethod\":\"COD\"}";
    var orderRes =
        mvc.perform(
                post("/api/v1/orders")
                    .header("Authorization", bearer(guestToken))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(codBody))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.status").value("PENDING"))
            .andExpect(jsonPath("$.data.paymentMethod").value("COD"))
            .andExpect(jsonPath("$.data.paymentStatus").value("PENDING"))
            .andExpect(jsonPath("$.data.guestCode").isString())
            .andReturn();
    long orderId =
        json.readTree(orderRes.getResponse().getContentAsString()).at("/data/id").asLong();
    assertThat(inventories.sumAvailableByBookId(bookId)).isEqualTo(3);

    // Staff views order detail, searches by keyword, confirms COD order, ships, and marks delivered
    mvc.perform(get("/api/v1/staff/orders/" + orderId).header("Authorization", bearer(staffToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.paymentMethod").value("COD"));
    mvc.perform(
            get("/api/v1/staff/orders?keyword=Guest").header("Authorization", bearer(staffToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalElements").value(1));

    // Guest cannot self-cancel their own order
    mvc.perform(
            put("/api/v1/orders/" + orderId + "/cancel")
                .header("Authorization", bearer(guestToken)))
        .andExpect(status().isForbidden());

    String orderCode =
        json.readTree(orderRes.getResponse().getContentAsString()).at("/data/orderCode").asText();

    // Guest logs into existing customer account AFTER placing an order -> no FK error, order stays
    // separate
    mvc.perform(
            post("/api/v1/auth/login")
                .header("Authorization", bearer(guestToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"customer@example.com\",\"password\":\"Password123\"}"))
        .andExpect(status().isOk());
    mvc.perform(get("/api/v1/orders").header("Authorization", bearer(customerToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalElements").value(0));

    // Public lookup works by orderCode + phone or email, and rejects wrong contact
    mvc.perform(get("/api/v1/orders/lookup?orderCode=" + orderCode + "&contact=wrong@example.com"))
        .andExpect(status().isNotFound());
    mvc.perform(get("/api/v1/orders/lookup?orderCode=" + orderCode + "&contact=0901234567"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.order.orderCode").value(orderCode))
        .andExpect(jsonPath("$.data.history.length()").value(1));

    updateStatus(orderId, "CONFIRMED")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.status").value("CONFIRMED"));
    // Confirmed order cannot be cancelled even by staff
    updateStatus(orderId, "CANCELLED").andExpect(status().isConflict());
    updateStatus(orderId, "SHIPPING")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.status").value("SHIPPING"));
    updateStatus(orderId, "DELIVERED")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.status").value("DELIVERED"))
        .andExpect(jsonPath("$.data.paymentStatus").value("SUCCESS"));
  }

  @Test
  void staffCanCancelPaidOrderBeforeConfirmationAndManageInventory() throws Exception {
    addCart(customerToken, 1).andExpect(status().isOk());
    long orderId = checkout(customerToken);
    pay(customerToken, orderId, "SUCCESS").andExpect(status().isCreated());
    // Customer cannot cancel PAID order
    mvc.perform(
            put("/api/v1/orders/" + orderId + "/cancel")
                .header("Authorization", bearer(customerToken)))
        .andExpect(status().isConflict());
    // Staff can cancel PAID order before confirmation -> stock restored
    updateStatus(orderId, "CANCELLED")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.status").value("CANCELLED"));
    assertThat(inventories.sumAvailableByBookId(bookId)).isEqualTo(5);

    // Simplified inventory list, import, open/close sale, and transactions
    var invRes =
        mvc.perform(
                get("/api/v1/inventory?keyword=Clean").header("Authorization", bearer(adminToken)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalElements").value(1))
            .andReturn();
    long inventoryId =
        json.readTree(invRes.getResponse().getContentAsString()).at("/data/content/0/id").asLong();
    mvc.perform(
            get("/api/v1/inventory/" + inventoryId + "/transactions")
                .header("Authorization", bearer(adminToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalElements").value(2));
    mvc.perform(
            post("/api/v1/inventory/import")
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"items\":[{\"bookId\":" + bookId + ",\"quantity\":3}],\"note\":\"Batch\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data[0].quantity").value(8));
    mvc.perform(
            post("/api/v1/inventory/open-sale")
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"bookId\":" + bookId + ",\"quantity\":2,\"note\":\"Mở bán\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.saleQuantity").value(2))
        .andExpect(jsonPath("$.data.availableQuantity").value(6));
    mvc.perform(
            post("/api/v1/inventory/close-sale")
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"bookId\":" + bookId + ",\"quantity\":1,\"note\":\"Đóng bán\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.saleQuantity").value(1))
        .andExpect(jsonPath("$.data.availableQuantity").value(7));
  }

  private boolean buyAfter(CountDownLatch start, Long userId, CheckoutRequest request)
      throws Exception {
    start.await();
    try {
      orders.checkoutOrder(userId, request);
      return true;
    } catch (AppException ex) {
      assertThat(ex.getStatus().value()).isEqualTo(409);
      return false;
    }
  }

  @Test
  void unifiedAuthMergesGuestCartAndRevokesGuestSession() throws Exception {
    for (String action : new String[] {"login", "register"}) {
      var guestResult =
          mvc.perform(post("/api/v1/auth/guest")).andExpect(status().isCreated()).andReturn();
      String guestToken =
          json.readTree(guestResult.getResponse().getContentAsString())
              .at("/data/accessToken")
              .asText();
      addCart(guestToken, 2).andExpect(status().isOk());

      if (action.equals("login")) {
        mvc.perform(
                post("/api/v1/auth/login")
                    .header("Authorization", bearer(guestToken))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        """
                        {"email":"customer@example.com","password":"wrong-password"}
                        """))
            .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/cart").header("Authorization", bearer(guestToken)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalQuantity").value(2));
      }

      String body =
          action.equals("login")
              ? """
              {"email":"customer@example.com","password":"Password123"}
              """
              : """
              {"fullName":"Guest Member","email":"merged@example.com","password":"Password123"}
              """;
      var result =
          mvc.perform(
                  post("/api/v1/auth/" + action)
                      .header("Authorization", bearer(guestToken))
                      .contentType(MediaType.APPLICATION_JSON)
                      .content(body))
              .andExpect(status().is(action.equals("login") ? 200 : 201))
              .andExpect(jsonPath("$.data.user.role").value("CUSTOMER"))
              .andReturn();
      String memberToken =
          json.readTree(result.getResponse().getContentAsString()).at("/data/accessToken").asText();
      mvc.perform(get("/api/v1/cart").header("Authorization", bearer(memberToken)))
          .andExpect(status().isOk())
          .andExpect(jsonPath("$.data.totalQuantity").value(2));
      mvc.perform(get("/api/v1/cart").header("Authorization", bearer(guestToken)))
          .andExpect(status().isUnauthorized());
    }
  }

  private ResultActions addCart(String token, int quantity) throws Exception {
    return mvc.perform(
        post("/api/v1/cart/items")
            .header("Authorization", bearer(token))
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"bookId\":" + bookId + ",\"quantity\":" + quantity + "}"));
  }

  private long checkout(String token) throws Exception {
    var result =
        mvc.perform(
                post("/api/v1/orders")
                    .header("Authorization", bearer(token))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(checkoutBody()))
            .andExpect(status().isCreated())
            .andReturn();
    return json.readTree(result.getResponse().getContentAsString()).at("/data/id").asLong();
  }

  private String checkoutBody() {
    return "{\"receiverName\":\"Buyer\",\"phoneNumber\":\"0901234567\",\"contactEmail\":\"buyer@example.com\",\"shippingAddress\":\"Hanoi\"}";
  }

  private ResultActions pay(String token, long orderId, String paymentStatus) throws Exception {
    return mvc.perform(
        post("/api/v1/payments/mock")
            .header("Authorization", bearer(token))
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"orderId\":"
                    + orderId
                    + ",\"paymentMethod\":\"MOCK_BANKING\",\"status\":\""
                    + paymentStatus
                    + "\"}"));
  }

  private ResultActions updateStatus(long orderId, String next) throws Exception {
    return mvc.perform(
        put("/api/v1/orders/" + orderId + "/status")
            .header("Authorization", bearer(staffToken))
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"status\":\"" + next + "\"}"));
  }

  @Test
  void customerCanManageMultipleAddresses() throws Exception {
    String addr1 =
        "{\"recipientName\":\"Nam\",\"phone\":\"0912345678\",\"provinceCode\":\"01\",\"districtCode\":\"001\",\"wardCode\":\"00001\",\"addressLine\":\"10"
            + " Ba Dinh\",\"isDefault\":false}";
    MvcResult res1 =
        mvc.perform(
                post("/api/v1/users/me/addresses")
                    .header("Authorization", bearer(customerToken))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(addr1))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.recipientName").value("Nam"))
            .andExpect(jsonPath("$.data.isDefault").value(true))
            .andReturn();
    long id1 = json.readTree(res1.getResponse().getContentAsString()).at("/data/id").asLong();

    String addr2 =
        "{\"recipientName\":\"Nam"
            + " Cty\",\"phone\":\"0912345678\",\"provinceCode\":\"01\",\"districtCode\":\"005\",\"wardCode\":\"00184\",\"addressLine\":\"54"
            + " Lieu Giai\",\"isDefault\":true}";
    MvcResult res2 =
        mvc.perform(
                post("/api/v1/users/me/addresses")
                    .header("Authorization", bearer(customerToken))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(addr2))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.isDefault").value(true))
            .andReturn();
    long id2 = json.readTree(res2.getResponse().getContentAsString()).at("/data/id").asLong();

    mvc.perform(get("/api/v1/users/me/addresses").header("Authorization", bearer(customerToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].id").value(id2))
        .andExpect(jsonPath("$.data[0].isDefault").value(true))
        .andExpect(jsonPath("$.data[1].id").value(id1))
        .andExpect(jsonPath("$.data[1].isDefault").value(false));

    mvc.perform(
            delete("/api/v1/users/me/addresses/" + id2)
                .header("Authorization", bearer(customerToken)))
        .andExpect(status().isOk());

    mvc.perform(
            get("/api/v1/users/me/addresses/" + id1).header("Authorization", bearer(customerToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.isDefault").value(true));
  }

  @Test
  void emailInboxRecordsAccountCreationAndOrderNotifications() throws Exception {
    // 1. Register new account -> creates ACCOUNT_CREATED email
    String regBody =
        "{\"fullName\":\"Mail"
            + " User\",\"email\":\"mailuser@example.com\",\"password\":\"Password123\"}";
    MvcResult regRes =
        mvc.perform(
                post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(regBody))
            .andExpect(status().isCreated())
            .andReturn();
    String newToken =
        json.readTree(regRes.getResponse().getContentAsString()).at("/data/accessToken").asText();

    mvc.perform(
            get("/api/v1/users/me/emails/unread-count").header("Authorization", bearer(newToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.unreadCount").value(1));

    // 2. Add to cart, checkout, then cancel -> creates ORDER_CREATED and ORDER_CANCELLED emails
    addCart(newToken, 1).andExpect(status().isOk());
    long orderId = checkout(newToken);
    mvc.perform(
            put("/api/v1/orders/" + orderId + "/cancel").header("Authorization", bearer(newToken)))
        .andExpect(status().isOk());

    MvcResult inboxRes =
        mvc.perform(
                get("/api/v1/users/me/emails?page=0&size=10")
                    .header("Authorization", bearer(newToken)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalElements").value(3))
            .andExpect(jsonPath("$.data.content[0].eventType").value("ORDER_CANCELLED"))
            .andExpect(jsonPath("$.data.content[1].eventType").value("ORDER_CREATED"))
            .andExpect(jsonPath("$.data.content[2].eventType").value("ACCOUNT_CREATED"))
            .andReturn();

    long firstEmailId =
        json.readTree(inboxRes.getResponse().getContentAsString())
            .at("/data/content/0/id")
            .asLong();
    mvc.perform(
            put("/api/v1/users/me/emails/" + firstEmailId + "/read")
                .header("Authorization", bearer(newToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.read").value(true));

    mvc.perform(
            get("/api/v1/users/me/emails/unread-count").header("Authorization", bearer(newToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.unreadCount").value(2));
  }

  @Test
  void forgotPasswordOtpResetsPasswordAndDashboardReturnsMetrics() throws Exception {
    // 1. Forgot password OTP flow
    mvc.perform(
            post("/api/v1/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"customer@example.com\"}"))
        .andExpect(status().isOk());

    String otp =
        jdbc.queryForObject(
            "select otp_code from password_reset_tokens where user_id = ? order by id desc limit 1",
            String.class,
            customer.getId());
    assertThat(otp).hasSize(6);

    mvc.perform(
            post("/api/v1/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"email\":\"customer@example.com\",\"otpCode\":\""
                        + otp
                        + "\",\"newPassword\":\"NewPass123\"}"))
        .andExpect(status().isOk());

    mvc.perform(
            post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"customer@example.com\",\"password\":\"NewPass123\"}"))
        .andExpect(status().isOk());

    // 2. Dashboard statistics (create & deliver an order + low stock check)
    addCart(otherToken, 4).andExpect(status().isOk());
    long orderId = checkout(otherToken);
    pay(otherToken, orderId, "SUCCESS").andExpect(status().isCreated());
    updateStatus(orderId, "CONFIRMED").andExpect(status().isOk());
    updateStatus(orderId, "SHIPPING").andExpect(status().isOk());
    updateStatus(orderId, "DELIVERED").andExpect(status().isOk());

    mvc.perform(
            get("/api/v1/admin/dashboard?groupBy=DAY").header("Authorization", bearer(adminToken)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.summary.deliveredOrders").value(1))
        .andExpect(jsonPath("$.data.summary.totalRevenue").value(344000))
        .andExpect(jsonPath("$.data.revenueSeries.length()").value(1))
        .andExpect(jsonPath("$.data.topBooks[0].soldQuantity").value(4))
        .andExpect(jsonPath("$.data.lowStockBooks[0].availableQuantity").value(1));
  }

  @Test
  void categoriesPagedDefaultsTo10PerPageAndFiltersByKeyword() throws Exception {
    for (int i = 1; i <= 11; i++) {
      categories.save(new Category(String.format("Cat %02d", i), "Desc " + i, true));
    }

    // 1 initial category + 11 new categories = 12 total -> page 0 has 10, page 1 has 2
    mvc.perform(get("/api/v1/categories/paged"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.size").value(10))
        .andExpect(jsonPath("$.data.totalElements").value(12))
        .andExpect(jsonPath("$.data.totalPages").value(2))
        .andExpect(jsonPath("$.data.content.length()").value(10));

    mvc.perform(get("/api/v1/categories/paged?page=1"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.page").value(1))
        .andExpect(jsonPath("$.data.content.length()").value(2));

    mvc.perform(get("/api/v1/categories/paged?keyword=Cat 11"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.totalElements").value(1))
        .andExpect(jsonPath("$.data.content[0].name").value("Cat 11"));
  }

  private String bearer(String token) {
    return "Bearer " + token;
  }
}
