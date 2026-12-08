// Design classes of KACoffee (report section 4.1.2 diagrams and 4.2 tables).
// Model attributes are taken from schema.json + design_tables.mjs; this file adds
// the association attributes and the methods of the Model classes, and the full
// View and Controller classes. Method names follow the messages of the sequence
// diagrams in section 3.4, so that each analysis message has a design method.
//
// attribute: [name, type, description]            (always private)
// method:    [signature, input, output, access, description]
// Descriptions are LaTeX-ready text; names and types are escaped by the generator.

const pub = "public", pri = "private";

// ---------------------------------------------------------------- Model
export const MODEL = {
  M_Customer: {
    desc: "A registered customer (member) with membership rank, loyalty points and default address.",
    assoc: [
      ["rank", "M_MembershipRank", "Current membership rank."],
      ["pointEntries", "List<M_CustomerPointLedger>", "Point awards of the customer."],
      ["notifications", "List<M_CustomerNotification>", "Notifications of the customer."],
    ],
    methods: [
      ["findByPhone(phone)", "phone: string", "M_Customer | null", pub, "Finds a customer by phone number, active or not (used to reject a duplicate registration)."],
      ["findActiveByPhone(phone)", "phone: string", "M_Customer | null", pub, "Finds an active customer by phone number (sign-in, member lookup, staff orders, bottle exchange)."],
      ["find(customerId)", "customerId: int", "M_Customer | null", pub, "Loads a customer by identifier."],
      ["create(data, rank, points)", "data: RegistrationData, rank: M_MembershipRank, points: int", "M_Customer", pub, "Creates an active customer with the hashed password, the default rank and zero points."],
      ["updateProfile(changes)", "changes: ProfileData", "M_Customer", pub, "Updates name, email and default delivery address."],
      ["addPoints(points)", "points: int", "int", pub, "Adds points to the balance and returns the new balance."],
      ["setRank(rank)", "rank: M_MembershipRank", "boolean", pub, "Sets a new rank when the balance reaches a higher rank."],
    ],
  },
  M_MembershipRank: {
    desc: "A membership rank (New, Silver, Gold, Diamond) and the points it requires.",
    methods: [
      ["getDefaultRank()", "None", "M_MembershipRank", pub, "Returns the New rank given to every new customer."],
      ["findAll()", "None", "List<M_MembershipRank>", pub, "Lists active ranks ordered by priority."],
      ["findHighestFor(totalPoints)", "totalPoints: int", "M_MembershipRank", pub, "Returns the highest rank whose minimum points is not above the balance."],
    ],
  },
  M_CustomerPointLedger: {
    desc: "One award of loyalty points for one completed order.",
    assoc: [
      ["customer", "M_Customer", "Customer who received the points."],
      ["order", "M_Order", "Completed order that earned the points."],
    ],
    methods: [
      ["create(customer, order, points)", "customer: M_Customer, order: M_Order, points: int", "M_CustomerPointLedger", pub, "Records an award; the unique order reference prevents a second award for the same order."],
      ["findByCustomer(customerId)", "customerId: int", "List<M_CustomerPointLedger>", pub, "Lists the point history of a customer, newest first."],
    ],
  },
  M_CustomerNotification: {
    desc: "A message shown to a customer in the member area.",
    assoc: [["customer", "M_Customer", "Recipient."]],
    methods: [
      ["createWelcome(customer)", "customer: M_Customer", "M_CustomerNotification", pub, "Creates the welcome message after registration."],
      ["createOrderReady(order)", "order: M_Order", "M_CustomerNotification", pub, "Tells the member that an order is ready."],
      ["createDeliveryFailed(order)", "order: M_Order", "M_CustomerNotification", pub, "Tells the member that a delivery failed."],
      ["createRankUp(customer)", "customer: M_Customer", "M_CustomerNotification", pub, "Tells the member about a new rank."],
      ["findByCustomer(customerId)", "customerId: int", "List<M_CustomerNotification>", pub, "Lists the notifications of a customer, newest first."],
      ["markAllRead(customerId)", "customerId: int", "int", pub, "Marks all notifications of the customer as read and returns how many changed."],
    ],
  },
  M_RefreshToken: {
    desc: "A refresh token issued at sign-in, stored as a hash.",
    methods: [
      ["store(refreshTokenHash, actor)", "refreshTokenHash: string, actor: M_Customer | M_Employee", "M_RefreshToken", pub, "Stores the hash of a new refresh token of the customer or employee, valid for 14 days."],
      ["findValid(tokenHash)", "tokenHash: string", "M_RefreshToken | null", pub, "Finds a token that is neither expired nor revoked."],
      ["revoke()", "None", "boolean", pub, "Marks the token as revoked at log-out, so that it can no longer renew the session."],
    ],
  },
  M_Branch: {
    desc: "A branch of the coffee chain.",
    methods: [
      ["findActive()", "None", "List<M_Branch>", pub, "Lists the branches that accept orders."],
      ["find(branchId)", "branchId: int", "M_Branch | null", pub, "Loads a branch by identifier."],
      ["create(branchData)", "branchData: BranchData", "M_Branch", pub, "Creates a branch with a unique code."],
      ["update(changes)", "changes: BranchData", "M_Branch", pub, "Updates branch details or deactivates it."],
    ],
  },
  M_Role: {
    desc: "An employee role (employee, shipper, manager, admin).",
    methods: [
      ["findByCode(code)", "code: string", "M_Role | null", pub, "Returns the role with the given code."],
      ["findAll()", "None", "List<M_Role>", pub, "Lists the active roles."],
    ],
  },
  M_Employee: {
    desc: "An internal account of a Staff member, Shipper, Manager or Admin.",
    assoc: [
      ["branch", "M_Branch", "Branch where the employee works."],
      ["role", "M_Role", "Role of the employee."],
    ],
    methods: [
      ["findActiveByUsername(name)", "name: string", "M_Employee | null", pub, "Finds an active employee for sign-in."],
      ["find(employeeId)", "employeeId: int", "M_Employee | null", pub, "Loads an employee, e.g. the shipper chosen in UC009."],
      ["findByBranch(branchId, role)", "branchId: int, role: string", "List<M_Employee>", pub, "Lists employees of a branch, optionally of one role."],
      ["create(employeeData)", "employeeData: EmployeeData", "M_Employee", pub, "Creates an account with a unique username and a hashed password."],
      ["update(changes)", "changes: EmployeeData", "M_Employee", pub, "Updates details, role, branch, password or active state."],
      ["isActiveShipperOf(branchId)", "branchId: int", "boolean", pub, "Checks that the employee is an active shipper of the branch."],
    ],
  },
  M_Category: {
    desc: "A menu category.",
    methods: [
      ["findActive()", "None", "List<M_Category>", pub, "Lists active categories in display order."],
      ["create(categoryData)", "categoryData: CategoryData", "M_Category", pub, "Creates a category with a unique slug."],
      ["update(changes)", "changes: CategoryData", "M_Category", pub, "Updates a category."],
      ["delete()", "None", "boolean", pub, "Deletes a category that no longer has products."],
    ],
  },
  M_Product: {
    desc: "A drink or bottled product with size prices and availability per channel.",
    assoc: [["category", "M_Category", "Category of the product."]],
    methods: [
      ["findForMenu(categoryId, keyword)", "categoryId: int, keyword: string", "List<M_Product>", pub, "Lists active products for the public menu."],
      ["findOnline(productIds)", "productIds: List<int>", "List<M_Product>", pub, "Loads products that are active and available online."],
      ["findInStore(productIds)", "productIds: List<int> | null", "List<M_Product>", pub, "Loads products that are active and available at the counter (all of them when no identifiers are given)."],
      ["findActiveBottled()", "None", "List<M_Product>", pub, "Lists active bottled products that can be given as a reward."],
      ["find(productId)", "productId: int", "M_Product | null", pub, "Loads a product by identifier."],
      ["getPrice(size)", "size: string", "int", pub, "Returns the small or large price if set, otherwise the default price."],
      ["create(productData)", "productData: ProductData", "M_Product", pub, "Creates a product with a unique slug."],
      ["update(changes)", "changes: ProductData", "M_Product", pub, "Updates a product."],
      ["delete()", "None", "boolean", pub, "Deletes a product."],
    ],
  },
  M_Order: {
    desc: "An order from any channel, with its items, totals, recipient and status.",
    assoc: [
      ["branch", "M_Branch", "Branch that prepares the order."],
      ["customer", "M_Customer | null", "Member who owns the order; null for a walk-in customer."],
      ["createdBy", "M_Employee | null", "Staff member who created a staff-assisted order."],
      ["discount", "M_Discount | null", "Discount code applied, if any."],
      ["items", "List<M_OrderItem>", "Lines of the order."],
      ["history", "List<M_OrderStatusHistory>", "Status changes."],
    ],
    methods: [
      ["create(orderData, items)", "orderData: OrderData, items: List<M_OrderItem>", "M_Order", pub, "Creates an order with status preparing and payment unpaid, and generates its order number."],
      ["find(orderId)", "orderId: int", "M_Order | null", pub, "Loads an order with its items."],
      ["findByBranch(branchId)", "branchId: int", "List<M_Order>", pub, "Lists the orders of a branch for the status screen."],
      ["findByCustomer(customerId)", "customerId: int", "List<M_Order>", pub, "Lists the orders of a customer, newest first."],
      ["setStatus(status)", "status: string", "boolean", pub, "Changes the status; cancelling also cancels the payment."],
      ["complete()", "None", "boolean", pub, "Sets status completed, payment paid and the completion time."],
      ["cancel()", "None", "boolean", pub, "Sets status and payment cancelled; allowed only while preparing."],
      ["addStatusHistory(change)", "change: StatusChange", "M_OrderStatusHistory", pub, "Records a status change."],
      ["markPointsAwarded()", "None", "boolean", pub, "Sets the time points were awarded, so that they are not awarded twice."],
      ["isOwnedBy(customerId)", "customerId: int", "boolean", pub, "Checks that the order belongs to the customer."],
    ],
  },
  M_OrderItem: {
    desc: "One line of an order.",
    assoc: [
      ["order", "M_Order", "Order that contains the line."],
      ["product", "M_Product", "Product ordered."],
    ],
    methods: [
      ["create(product, options, quantity)", "product: M_Product, options: ItemOptions, quantity: int", "M_OrderItem", pub, "Creates a line with snapshots of the product name, type and the unit price of the chosen size."],
      ["getLineTotal()", "None", "int", pub, "Returns unit price $\\times$ quantity."],
    ],
  },
  M_OrderStatusHistory: {
    desc: "One status change of an order.",
    assoc: [["order", "M_Order", "Order whose status changed."]],
    methods: [
      ["create(order, from, to, actor, note)", "order: M_Order, from: string | null, to: string, actor: M_Customer | M_Employee, note: string | null", "M_OrderStatusHistory", pub, "Records who changed the status, from what to what, and when."],
    ],
  },
  M_Delivery: {
    desc: "The delivery record of a delivery order.",
    assoc: [
      ["order", "M_Order", "Order being delivered."],
      ["branch", "M_Branch", "Branch that ships the order."],
      ["shipper", "M_Employee | null", "Assigned shipper; null until assignment."],
      ["history", "List<M_DeliveryStatusHistory>", "Status changes."],
    ],
    methods: [
      ["create(order, status)", "order: M_Order, status: string", "M_Delivery", pub, "Creates the delivery with status pending\\_assignment when a delivery order becomes ready."],
      ["find(deliveryId)", "deliveryId: int", "M_Delivery | null", pub, "Loads a delivery with its order."],
      ["findInScope(branchId)", "branchId: int | null", "List<M_Delivery>", pub, "Lists deliveries of one branch, or of all branches for Admin."],
      ["findByShipper(shipperId)", "shipperId: int", "List<M_Delivery>", pub, "Lists the deliveries assigned to a shipper."],
      ["assign(shipper)", "shipper: M_Employee", "boolean", pub, "Assigns or reassigns the shipper and sets status assigned."],
      ["setStatus(next)", "next: string", "boolean", pub, "Moves to picked\\_up, delivering or delivered and records the time."],
      ["setFailed(reason)", "reason: string", "boolean", pub, "Sets status failed with the reason and time."],
      ["addStatusHistory(change)", "change: StatusChange", "M_DeliveryStatusHistory", pub, "Records a status change."],
      ["isAssignedTo(shipperId)", "shipperId: int", "boolean", pub, "Checks that the delivery belongs to the shipper."],
    ],
  },
  M_DeliveryStatusHistory: {
    desc: "One status change of a delivery.",
    assoc: [
      ["delivery", "M_Delivery", "Delivery whose status changed."],
      ["changedBy", "M_Employee", "Employee who made the change."],
    ],
    methods: [
      ["create(delivery, from, to, employee, note)", "delivery: M_Delivery, from: string | null, to: string, employee: M_Employee, note: string | null", "M_DeliveryStatusHistory", pub, "Records who changed the delivery status and when."],
    ],
  },
  M_Discount: {
    desc: "A discount code and its conditions.",
    assoc: [["rankEligibilities", "List<M_DiscountRankEligibility>", "Links to the ranks allowed to use the code; empty means every rank."]],
    methods: [
      ["findAll()", "None", "List<M_Discount>", pub, "Lists all codes for the administration page."],
      ["findByCode(code)", "code: string", "M_Discount | null", pub, "Finds a code, ignoring case and spaces."],
      ["create(codeData, active)", "codeData: DiscountData, active: boolean", "M_Discount", pub, "Creates a code stored in upper case."],
      ["update(changes)", "changes: DiscountData", "M_Discount", pub, "Updates a code and its conditions."],
      ["addEligibleRanks(ranks)", "ranks: List<M_MembershipRank>", "List<M_DiscountRankEligibility>", pub, "Links the code to the ranks that may use it."],
      ["getEligibleRanks()", "None", "List<M_MembershipRank>", pub, "Returns the linked ranks; an empty list means that every rank may use the code."],
      ["isValidAt(time)", "time: datetime", "boolean", pub, "Checks that the code is active and inside its validity period."],
      ["recordUsage(customer, order)", "customer: M_Customer, order: M_Order", "M_CustomerDiscountUsage", pub, "Records that a member used the code on an order."],
    ],
  },
  M_DiscountRankEligibility: {
    desc: "Link between a discount code and a membership rank that may use it.",
    assoc: [
      ["discount", "M_Discount", "Discount code."],
      ["rank", "M_MembershipRank", "Rank allowed to use the code."],
    ],
    methods: [
      ["create(discount, rank)", "discount: M_Discount, rank: M_MembershipRank", "M_DiscountRankEligibility", pub, "Creates the link."],
    ],
  },
  M_CustomerDiscountUsage: {
    desc: "Use of a discount code by a member on one order.",
    assoc: [
      ["customer", "M_Customer", "Member who used the code."],
      ["discount", "M_Discount", "Discount code used."],
      ["order", "M_Order", "Order on which the code was used."],
    ],
    methods: [
      ["create(customer, discount, order)", "customer: M_Customer, discount: M_Discount, order: M_Order", "M_CustomerDiscountUsage", pub, "Records the usage; one usage per order."],
    ],
  },
  M_BottleExchangeRecord: {
    desc: "A bottle exchange processed at a branch.",
    assoc: [
      ["branch", "M_Branch", "Branch where the exchange took place."],
      ["customer", "M_Customer | null", "Member; null for an unregistered customer."],
      ["rewardProduct", "M_Product", "Bottled product given."],
      ["processor", "M_Employee", "Staff member who processed it."],
    ],
    methods: [
      ["create(branch, staff, member, reward)", "branch: M_Branch, staff: M_Employee, member: M_Customer | null, reward: Reward", "M_BottleExchangeRecord", pub, "Records the exchange with the returned bottles, the reward product and quantity."],
      ["findAll()", "None", "List<M_BottleExchangeRecord>", pub, "Lists the exchanges of all branches, newest first, for the history page."],
    ],
  },
  M_AuditLog: {
    desc: "An entry of the audit trail.",
    methods: [
      ["record(entry)", "entry: AuditData", "M_AuditLog", pub, "Writes an entry with the action, actor, branch, affected record and description."],
      ["findInScope(branchId, filter)", "branchId: int | null, filter: LogFilter", "List<M_AuditLog>", pub, "Lists entries of one branch, or of all branches for Admin."],
    ],
  },
  M_RoleTargetPolicy: {
    desc: "Monthly targets and bonus rules of an employee role.",
    methods: [
      ["findAll()", "None", "List<M_RoleTargetPolicy>", pub, "Lists the role policies."],
      ["create(policyData)", "policyData: RoleTargetData", "M_RoleTargetPolicy", pub, "Creates the policy of a role (one per role)."],
      ["update(changes)", "changes: RoleTargetData", "M_RoleTargetPolicy", pub, "Updates targets and bonus rules."],
    ],
  },
  M_BranchTargetPolicy: {
    desc: "Monthly targets and bonus rules of a branch.",
    assoc: [["branch", "M_Branch", "Branch of the policy."]],
    methods: [
      ["findAll()", "None", "List<M_BranchTargetPolicy>", pub, "Lists the branch policies."],
      ["create(policyData)", "policyData: BranchTargetData", "M_BranchTargetPolicy", pub, "Creates the policy of a branch (one per branch)."],
      ["update(changes)", "changes: BranchTargetData", "M_BranchTargetPolicy", pub, "Updates targets and bonus rules."],
    ],
  },
  M_SystemSetting: {
    desc: "The system-wide settings (a single row).",
    methods: [
      ["get()", "None", "M_SystemSetting", pub, "Returns the settings, creating the default row if it does not exist."],
      ["update(changes)", "changes: SettingsData", "M_SystemSetting", pub, "Updates texts, contacts and the delivery fee."],
    ],
  },
};

// Associations for the Model class diagram: [from, to, fromMult, toMult, kind, label]
// kind: "assoc" (plain), "comp" (composition, diamond at `from`)
export const MODEL_LINKS = [
  ["M_Customer", "M_MembershipRank", "0..*", "1", "assoc", "holds"],
  ["M_Customer", "M_CustomerPointLedger", "1", "0..*", "comp", ""],
  ["M_Customer", "M_CustomerNotification", "1", "0..*", "comp", ""],
  ["M_Employee", "M_Branch", "0..*", "1", "assoc", "works at"],
  ["M_Employee", "M_Role", "0..*", "1", "assoc", "has"],
  ["M_Product", "M_Category", "0..*", "1", "assoc", "belongs to"],
  ["M_Order", "M_OrderItem", "1", "1..*", "comp", ""],
  ["M_Order", "M_OrderStatusHistory", "1", "1..*", "comp", ""],
  ["M_OrderItem", "M_Product", "0..*", "1", "assoc", ""],
  ["M_Order", "M_Customer", "0..*", "0..1", "assoc", "owned by"],
  ["M_Order", "M_Branch", "0..*", "1", "assoc", "prepared at"],
  ["M_Order", "M_Discount", "0..*", "0..1", "assoc", "uses"],
  ["M_Delivery", "M_Order", "0..1", "1", "assoc", "delivers"],
  ["M_Delivery", "M_Employee", "0..*", "0..1", "assoc", "shipper"],
  ["M_Delivery", "M_Branch", "0..*", "1", "assoc", "shipped from"],
  ["M_DeliveryStatusHistory", "M_Employee", "0..*", "1", "assoc", "changed by"],
  ["M_Order", "M_Employee", "0..*", "0..1", "assoc", "created by"],
  ["M_Delivery", "M_DeliveryStatusHistory", "1", "1..*", "comp", ""],
  ["M_Discount", "M_DiscountRankEligibility", "1", "0..*", "comp", ""],
  ["M_DiscountRankEligibility", "M_MembershipRank", "0..*", "1", "assoc", ""],
  ["M_CustomerDiscountUsage", "M_Discount", "0..*", "1", "assoc", ""],
  ["M_CustomerDiscountUsage", "M_Customer", "0..*", "1", "assoc", ""],
  ["M_CustomerDiscountUsage", "M_Order", "0..1", "1", "assoc", ""],
  ["M_CustomerPointLedger", "M_Order", "0..1", "1", "assoc", ""],
  ["M_BottleExchangeRecord", "M_Branch", "0..*", "1", "assoc", ""],
  ["M_BottleExchangeRecord", "M_Customer", "0..*", "0..1", "assoc", ""],
  ["M_BottleExchangeRecord", "M_Product", "0..*", "1", "assoc", "reward"],
  ["M_BottleExchangeRecord", "M_Employee", "0..*", "1", "assoc", "processed by"],
  ["M_BranchTargetPolicy", "M_Branch", "0..1", "1", "assoc", ""],
];

// ---------------------------------------------------------------- View
export const VIEW = {
  V_HomePage: {
    group: "public", ucs: ["UC012"],
    desc: "Public landing page with the brand headline, the public notice, the best-selling products and links to the menu and registration.",
    attrs: [["headline", "string", "Headline and notice from the system settings."], ["bestSellers", "List<Product>", "Best-selling products."]],
    methods: [
      ["displayPage()", "None", "None", pub, "Loads the settings and the best-selling products and shows the page."],
      ["openMenu()", "None", "None", pub, "Navigates to the menu page."],
    ],
  },
  V_MenuPage: {
    group: "public", ucs: ["UC012"],
    desc: "Public menu: categories, product cards with prices and a search box.",
    attrs: [["categories", "List<Category>", "Category filter."], ["products", "List<Product>", "Products shown."], ["keyword", "string", "Search text."]],
    methods: [
      ["displayMenu(categoryId, keyword)", "categoryId: int, keyword: string", "None", pub, "Loads and shows the products of the chosen category or search."],
      ["selectProduct(product)", "product: Product", "None", pub, "Opens the options form of the product."],
    ],
  },
  V_ProductOptionsForm: {
    group: "public", ucs: ["UC013", "UC014"],
    desc: "Form for the options of one product ordered online: size, ice level, sugar level, quantity and a note, with the line total. The serving option (dine-in or takeaway) is not offered here; it is chosen only on the POS screen.",
    attrs: [["product", "Product", "Product being added."], ["options", "ItemOptions", "Chosen size, ice level, sugar level and note."], ["quantity", "int", "Quantity (1--50)."]],
    methods: [
      ["showOptions(product)", "product: Product", "None", pub, "Shows the options with the price of each size."],
      ["addToCart()", "None", "None", pub, "Adds the configured product to the cart."],
    ],
  },
  V_CartPage: {
    group: "public", ucs: ["UC014", "UC015"],
    desc: "Shopping cart with the lines, their options and the subtotal.",
    attrs: [["lines", "List<CartLine>", "Cart lines."], ["subtotal", "int", "Sum of the line totals."]],
    methods: [
      ["displayCart()", "None", "None", pub, "Shows the cart or an empty-cart message."],
      ["changeLine(lineId, changes)", "lineId: string, changes: ItemOptions", "None", pub, "Changes the options or quantity of a line."],
      ["removeLine(lineId)", "lineId: string", "None", pub, "Removes a line."],
      ["selectCheckout()", "None", "None", pub, "Goes to checkout, asking a guest to sign in first."],
    ],
  },
  V_RegistrationForm: {
    group: "public", ucs: ["UC001"],
    desc: "Registration form for a new customer.",
    attrs: [["phoneField", "string", "Phone number."], ["passwordField", "string", "Password."], ["fullNameField", "string", "Full name."], ["emailField", "string", "Optional email."], ["errorMessages", "List<string>", "Field and server errors."]],
    methods: [
      ["openRegistration()", "None", "None", pub, "Shows the empty form."],
      ["submit(registrationData)", "registrationData: RegistrationData", "None", pub, "Sends the form to the controller."],
      ["checkRequiredFields()", "None", "boolean", pri, "Checks that the required fields are filled before sending."],
      ["saveSession(tokens)", "tokens: Tokens", "None", pri, "Hands the tokens and profile to the session controller and opens the work area."],
    ],
  },
  V_LoginForm: {
    group: "public", ucs: ["UC006"],
    desc: "Sign-in form of one portal. Each portal has its own form: the customer portal asks for the phone number, the Staff, Shipper and Admin portals ask for the username (a Manager signs in at the Staff or Admin portal).",
    attrs: [["portal", "string", "customer, staff, shipper or admin."], ["identifierField", "string", "Phone number (customer portal) or username (employee portals)."], ["passwordField", "string", "Password."], ["errorMessage", "string", "Invalid credentials message."]],
    methods: [
      ["openSignIn(portal)", "portal: string", "None", pub, "Shows the form of the portal."],
      ["submit(credentials)", "credentials: Credentials", "None", pub, "Sends the credentials to the controller."],
      ["saveSession(tokens, profile)", "tokens: Tokens, profile: Profile", "None", pri, "Hands the tokens and profile to the session controller and opens the work area."],
    ],
  },
  V_AppHeader: {
    group: "public", ucs: ["UC007"],
    desc: "Header shown on every page: navigation, cart badge, account menu and the log-out button.",
    attrs: [["actor", "Profile | null", "Signed-in user, if any."], ["cartCount", "int", "Number of cart items."]],
    methods: [
      ["selectLogOut()", "None", "None", pub, "Asks the session controller to end the session, then tells the protected route that the session has ended."],
      ["showSignedOut()", "None", "None", pub, "Shows the header of a visitor who is not signed in."],
    ],
  },
  V_ProtectedRoute: {
    group: "public", ucs: ["UC006", "UC007"],
    desc: "Guard placed around protected pages; it lets through only a signed-in user of an allowed role.",
    attrs: [["actorType", "string", "customer or employee."], ["roles", "List<string>", "Roles allowed."], ["redirectTo", "string", "Sign-in page of the portal."]],
    methods: [
      ["checkAccess()", "None", "boolean", pub, "Checks the stored session against the allowed actor type and roles."],
      ["sessionEnded()", "None", "None", pub, "Called by the header after log-out; if the current page is protected, redirects to the sign-in page."],
      ["redirectToSignIn()", "None", "None", pri, "Redirects to the sign-in page of the portal."],
    ],
  },
  V_NotificationPanel: {
    group: "customer", ucs: ["UC020"],
    desc: "List of the customer's notifications with unread markers.",
    attrs: [["notifications", "List<Notification>", "Notifications, newest first."], ["unreadCount", "int", "Unread notifications."]],
    methods: [
      ["displayNotifications()", "None", "None", pub, "Loads and shows the notifications."],
      ["markAllRead()", "None", "None", pub, "Marks all notifications as read."],
    ],
  },
  V_CheckoutPage: {
    group: "customer", ucs: ["UC002", "UC016"],
    desc: "Checkout form: branch, pickup or delivery, recipient, address, discount code and the order summary.",
    attrs: [["branchSelect", "List<Branch>", "Active branches."], ["fulfillmentMethod", "string", "pickup or delivery."], ["recipient", "RecipientData", "Name, phone and delivery address."], ["discountCodeField", "string", "Code entered."], ["summary", "OrderSummary", "Subtotal, discount, delivery fee and total."]],
    methods: [
      ["selectCheckout()", "None", "None", pub, "Loads the checkout options and shows the form."],
      ["fillCheckoutForm(details)", "details: CheckoutDetails", "None", pub, "Updates the form and the summary."],
      ["previewDiscount(code)", "code: string", "None", pub, "Shows the discount or the reason the code is refused."],
      ["confirmOrder()", "None", "None", pub, "Sends the order request."],
      ["clearCart()", "None", "None", pri, "Empties the cart after the order is created."],
    ],
  },
  V_ProfilePage: {
    group: "customer", ucs: ["UC011"],
    desc: "Profile form of the signed-in customer.",
    attrs: [["profileForm", "ProfileData", "Name, email and default address."], ["phone", "string", "Phone number (read only)."]],
    methods: [
      ["displayProfile()", "None", "None", pub, "Loads and shows the profile."],
      ["saveProfile(changes)", "changes: ProfileData", "None", pub, "Sends the changes and shows the result."],
    ],
  },
  V_OrderHistoryPage: {
    group: "customer", ucs: ["UC017"],
    desc: "List of the customer's orders with number, date, total and status.",
    attrs: [["orders", "List<OrderSummary>", "Orders of the customer."]],
    methods: [
      ["displayOrders()", "None", "None", pub, "Loads and shows the orders."],
      ["openOrder(orderId)", "orderId: int", "None", pub, "Opens the details of an order."],
    ],
  },
  V_OrderDetailPage: {
    group: "customer", ucs: ["UC017", "UC018"],
    desc: "Details of one order: items, totals, status history and the cancel button while the order is preparing.",
    attrs: [["order", "Order", "Order shown."], ["canCancel", "boolean", "True while the status is preparing."]],
    methods: [
      ["displayOrder(orderId)", "orderId: int", "None", pub, "Loads and shows the order."],
      ["cancelOrder()", "None", "None", pub, "Asks for confirmation and cancels the order."],
    ],
  },
  V_MembershipPage: {
    group: "customer", ucs: ["UC019"],
    desc: "Membership page: current rank, point balance, progress to the next rank and the points each rank needs, the notification panel, the point history and the discount offers available to the rank.",
    attrs: [["summary", "MembershipSummary", "Rank, points, next rank and the rank thresholds."], ["notificationPanel", "V_NotificationPanel", "Notifications shown on the page."], ["pointHistory", "List<PointEntry>", "Point awards."], ["offers", "List<Discount>", "Discount codes the rank may use."]],
    methods: [
      ["displayMembership()", "None", "None", pub, "Loads and shows the summary, the notifications, the history and the offers."],
    ],
  },
  V_POSOrderScreen: {
    group: "staff", ucs: ["UC003", "UC021", "UC016"],
    desc: "Counter screen for staff-assisted orders: product list, item options, member lookup, recipient, discount code and total.",
    attrs: [["source", "string", "in\\_store or phone."], ["products", "List<Product>", "Products sold at the counter."], ["items", "List<CartLine>", "Items of the order."], ["member", "MemberInfo | null", "Member found by phone."], ["discountCodeField", "string", "Code entered."]],
    methods: [
      ["openPOS(source)", "source: string", "None", pub, "Loads the products and shows an empty order."],
      ["addItem(product, options)", "product: Product, options: ItemOptions", "None", pub, "Adds an item and updates the subtotal."],
      ["lookUpMember(phone)", "phone: string", "None", pub, "Shows the member or ``not found''."],
      ["enterRecipientAndCode(details)", "details: RecipientData", "None", pub, "Updates recipient, fulfilment method and code."],
      ["confirmOrder()", "None", "None", pub, "Sends the order and shows the created order, discount and total."],
    ],
  },
  V_OrderStatusScreen: {
    group: "staff", ucs: ["UC008"],
    desc: "List of the branch's orders with their status and the allowed next statuses.",
    attrs: [["orders", "List<Order>", "Orders of the branch."], ["statusFilter", "string", "Status shown."]],
    methods: [
      ["openOrderStatus()", "None", "None", pub, "Loads and shows the orders."],
      ["changeStatus(order, newStatus)", "order: Order, newStatus: string", "None", pub, "Sends the new status and refreshes the order."],
    ],
  },
  V_BottleExchangeScreen: {
    group: "staff", ucs: ["UC010"],
    desc: "Bottle exchange form: phone number (optional), returned bottles, reward product and note.",
    attrs: [["phoneField", "string", "Member phone, optional."], ["bottlesField", "int", "Returned bottles."], ["rewardSelect", "List<Product>", "Bottled products."], ["noteField", "string", "Note."]],
    methods: [
      ["openBottleExchange()", "None", "None", pub, "Loads the reward products and shows the form."],
      ["submit(exchangeData)", "exchangeData: ExchangeData", "None", pub, "Sends the exchange and shows the reward quantity."],
    ],
  },
  V_ShipperDeliveryScreen: {
    group: "shipper", ucs: ["UC005"],
    desc: "The shipper's assigned deliveries with order details and the next action.",
    attrs: [["deliveries", "List<Delivery>", "Assigned deliveries."], ["reasonField", "string", "Failure reason."]],
    methods: [
      ["openDeliveries()", "None", "None", pub, "Loads and shows the assigned deliveries."],
      ["act(delivery, action, reason)", "delivery: Delivery, action: string, reason: string", "None", pub, "Records pick up, start, delivered or failed; asks for a reason when failing."],
    ],
  },
  V_DeliveryBoard: {
    group: "admin", ucs: ["UC009"],
    desc: "Deliveries of the branch with their status, shipper and an assign control.",
    attrs: [["deliveries", "List<Delivery>", "Deliveries in scope."], ["shippers", "List<Employee>", "Active shippers of the branch."]],
    methods: [
      ["openDeliveries()", "None", "None", pub, "Loads and shows the deliveries."],
      ["assign(delivery, shipper)", "delivery: Delivery, shipper: Employee", "None", pub, "Assigns or reassigns the shipper."],
    ],
  },
  V_DashboardPage: {
    group: "admin", ucs: ["UC036"],
    desc: "Business dashboard: order and revenue figures, revenue by day, delivery performance, staff performance of the month and branch target progress.",
    attrs: [["branchFilter", "int | null", "Branch shown (fixed for a manager)."], ["reports", "DashboardData", "Figures shown."]],
    methods: [
      ["displayDashboard(branchId)", "branchId: int | null", "None", pub, "Loads and shows the figures of the branch, or of all branches for Admin."],
    ],
  },
  V_EmployeePage: {
    group: "admin", ucs: ["UC031", "UC032"],
    desc: "List of employees with a form to create or update an account.",
    attrs: [["employees", "List<Employee>", "Employees in scope."], ["employeeForm", "EmployeeData", "Username, name, phone, role, branch, password, active."]],
    methods: [
      ["displayEmployees()", "None", "None", pub, "Loads and shows the employees."],
      ["submitCreate(employeeData)", "employeeData: EmployeeData", "None", pub, "Creates an account."],
      ["submitUpdate(id, changes)", "id: int, changes: EmployeeData", "None", pub, "Updates an account."],
    ],
  },
  V_AuditLogPage: {
    group: "admin", ucs: ["UC037"],
    desc: "Read-only audit log, newest entries first, with filters by branch, action and free text (description or actor).",
    attrs: [["entries", "List<AuditEntry>", "Log entries."], ["filter", "LogFilter", "Branch, action and search text."]],
    methods: [
      ["displayLog(filter)", "filter: LogFilter", "None", pub, "Loads and shows the entries."],
    ],
  },
  V_BranchPage: {
    group: "admin", ucs: ["UC029", "UC030"],
    desc: "List of branches with a create and update form.",
    attrs: [["branches", "List<Branch>", "All branches."], ["branchForm", "BranchData", "Branch details."]],
    methods: [
      ["displayBranches()", "None", "None", pub, "Loads and shows the branches."],
      ["submitCreate(branchData)", "branchData: BranchData", "None", pub, "Creates a branch."],
      ["submitUpdate(id, changes)", "id: int, changes: BranchData", "None", pub, "Updates a branch."],
    ],
  },
  V_SystemSettingsPage: {
    group: "admin", ucs: ["UC035"],
    desc: "Form of the system settings.",
    attrs: [["settingsForm", "SettingsData", "Site texts, contacts, notice and delivery fee."]],
    methods: [
      ["displaySettings()", "None", "None", pub, "Loads and shows the settings."],
      ["saveSettings(changes)", "changes: SettingsData", "None", pub, "Saves the settings."],
    ],
  },
  V_TargetPage: {
    group: "admin", ucs: ["UC033", "UC034"],
    desc: "Role and branch target policies with create and update forms.",
    attrs: [["roleTargets", "List<RoleTarget>", "Role policies."], ["branchTargets", "List<BranchTarget>", "Branch policies."], ["targetForm", "TargetData", "Targets and bonus rules."]],
    methods: [
      ["displayTargets()", "None", "None", pub, "Loads and shows the policies."],
      ["submitCreate(kind, targetData)", "kind: string, targetData: TargetData", "None", pub, "Creates a role or branch policy."],
      ["submitUpdate(kind, id, changes)", "kind: string, id: int, changes: TargetData", "None", pub, "Updates a policy."],
    ],
  },
  V_CategoryPage: {
    group: "admin", ucs: ["UC026", "UC027", "UC028"],
    desc: "List of categories with create, update and delete actions.",
    attrs: [["categories", "List<Category>", "Categories."], ["categoryForm", "CategoryData", "Name, slug, description, order, active."]],
    methods: [
      ["displayCategories()", "None", "None", pub, "Loads and shows the categories."],
      ["submitCreate(categoryData)", "categoryData: CategoryData", "None", pub, "Creates a category."],
      ["submitUpdate(id, changes)", "id: int, changes: CategoryData", "None", pub, "Updates a category."],
      ["delete(id)", "id: int", "None", pub, "Asks for confirmation and deletes a category."],
    ],
  },
  V_ProductPage: {
    group: "admin", ucs: ["UC023", "UC024", "UC025"],
    desc: "List of products with create, update and delete actions.",
    attrs: [["products", "List<Product>", "Products."], ["productForm", "ProductData", "Category, name, slug, type, size prices, image, badge, flavour note, description, featured, active and channel availability."]],
    methods: [
      ["displayProducts()", "None", "None", pub, "Loads and shows the products."],
      ["submitCreate(productData)", "productData: ProductData", "None", pub, "Creates a product."],
      ["submitUpdate(id, changes)", "id: int, changes: ProductData", "None", pub, "Updates a product."],
      ["delete(id)", "id: int", "None", pub, "Asks for confirmation and deletes a product."],
    ],
  },
  V_DiscountCodePage: {
    group: "admin", ucs: ["UC004", "UC022"],
    desc: "List of discount codes with a create and update form.",
    attrs: [["codes", "List<Discount>", "Discount codes."], ["ranks", "List<Rank>", "Ranks to choose from."], ["codeForm", "DiscountData", "Code, type, value, minimum, dates, ranks, active."]],
    methods: [
      ["openDiscountCodes()", "None", "None", pub, "Loads the codes and ranks and shows the page."],
      ["submit(codeData)", "codeData: DiscountData", "None", pub, "Creates or updates a code."],
      ["refreshListAndResetForm()", "None", "None", pri, "Reloads the list and clears the form after success."],
    ],
  },
  V_BottleExchangeHistoryPage: {
    group: "admin", ucs: ["UC038"],
    desc: "Read-only list of the bottle exchanges of all branches, newest first: time, branch, staff member, member, returned bottles and reward.",
    attrs: [["exchanges", "List<Exchange>", "Exchanges."]],
    methods: [
      ["displayExchanges()", "None", "None", pub, "Loads and shows the exchanges."],
    ],
  },
};

// ---------------------------------------------------------------- Controller
export const CONTROL = {
  C_RegisterController: {
    group: "account", ucs: ["UC001"],
    desc: "Registers a new customer and signs them in.",
    attrs: [["validationRules", "ValidationRules", "Length rules of phone, password, name and email."]],
    methods: [
      ["register(registrationData)", "registrationData: RegistrationData", "Tokens", pub, "Validates, rejects a registered phone, creates the customer with the New rank, sends the welcome notification and issues tokens."],
      ["validateLengths(data)", "data: RegistrationData", "List<string>", pri, "Returns the validation errors."],
      ["issueTokens(customer)", "customer: M_Customer", "Tokens", pri, "Creates an access token (1 hour) and stores a refresh token (14 days) for the new customer."],
    ],
  },
  C_LoginController: {
    group: "account", ucs: ["UC006", "UC007"],
    desc: "Authenticates customers and employees, issues and renews tokens and revokes them at log-out.",
    attrs: [["tokenService", "TokenService", "Creates signed access and refresh tokens."]],
    methods: [
      ["logIn(portal, credentials)", "portal: string, credentials: Credentials", "LoginResult", pub, "Finds the active account of the portal, verifies the password and issues tokens with the role."],
      ["logOut(refreshToken)", "refreshToken: string", "None", pub, "Finds the stored token with M\\_RefreshToken.findValid and revokes it."],
      ["refresh(refreshToken)", "refreshToken: string", "Tokens", pub, "Issues a new access token if the refresh token is valid."],
      ["verifyPassword(password, hash)", "password: string, hash: string", "boolean", pri, "Compares the password with the stored hash."],
      ["issueTokens(actor)", "actor: M_Customer | M_Employee", "Tokens", pri, "Creates an access token (1 hour) and stores a refresh token (14 days)."],
    ],
  },
  C_SessionController: {
    group: "account", ucs: ["UC007"],
    desc: "Runs in the browser: keeps the session (tokens and profile) of the signed-in user, renews the access token and ends the session.",
    attrs: [["tokens", "Tokens", "Stored access and refresh tokens."], ["profile", "Profile", "Signed-in user and role."]],
    methods: [
      ["startSession(tokens, profile)", "tokens: Tokens, profile: Profile", "None", pub, "Keeps the tokens and profile of the signed-in user."],
      ["logOut()", "None", "None", pub, "Calls C\\_LoginController.logOut on the server with the refresh token of the session, then clears the local session."],
      ["refresh(refreshToken)", "refreshToken: string", "Tokens", pub, "Calls C\\_LoginController.refresh on the server to obtain a new access token."],
      ["clearTokensAndProfile()", "None", "None", pri, "Removes the tokens and profile from the browser."],
    ],
  },
  C_AccessGuard: {
    group: "account", ucs: ["all protected use cases"],
    desc: "Checks the token, role and branch of every protected request.",
    attrs: [["currentActor", "M_Customer | M_Employee", "User of the request."]],
    methods: [
      ["getCurrentActor(token)", "token: string", "M_Customer | M_Employee", pub, "Decodes the token and loads the active user."],
      ["requireRole(roles)", "roles: List<string>", "M_Employee", pub, "Rejects the request if the role is not allowed (Manager inherits Staff, Admin inherits Manager)."],
      ["resolveBranchScope(branchId)", "branchId: int | null", "int | null", pub, "Pins a manager to their own branch; Admin may choose any branch."],
      ["ensureSameBranch(branchId)", "branchId: int", "None", pub, "Rejects Staff, Shipper and Manager access to another branch."],
    ],
  },
  C_ProfileController: {
    group: "account", ucs: ["UC011"],
    desc: "Reads and updates the profile of the signed-in customer.",
    attrs: [["currentCustomer", "M_Customer", "Signed-in customer."]],
    methods: [
      ["getProfile()", "None", "Profile", pub, "Returns the profile."],
      ["updateProfile(changes)", "changes: ProfileData", "Profile", pub, "Validates and saves the changes."],
    ],
  },
  C_MenuController: {
    group: "ordering", ucs: ["UC012"],
    desc: "Provides the public menu.",
    attrs: [],
    methods: [
      ["listCategories()", "None", "List<M_Category>", pub, "Returns the active categories."],
      ["listProducts(categoryId, keyword)", "categoryId: int, keyword: string", "List<M_Product>", pub, "Returns the active products to show."],
      ["getProduct(productId)", "productId: int", "M_Product", pub, "Returns one product with its size prices."],
    ],
  },
  C_CartController: {
    group: "ordering", ucs: ["UC013", "UC014", "UC015"],
    desc: "Runs in the browser: keeps the cart lines until checkout; the server prices them again when the order is placed.",
    attrs: [["lines", "List<CartLine>", "Cart lines with options and quantity."]],
    methods: [
      ["addItem(product, options, quantity)", "product: Product, options: ItemOptions, quantity: int", "None", pub, "Adds a line, or increases the quantity of an identical line."],
      ["updateItem(lineId, changes)", "lineId: string, changes: ItemOptions", "None", pub, "Changes the options or quantity of a line."],
      ["removeItem(lineId)", "lineId: string", "None", pub, "Removes a line."],
      ["getSubtotal()", "None", "int", pub, "Returns the sum of the line totals."],
      ["clear()", "None", "None", pub, "Empties the cart."],
    ],
  },
  C_PlaceOrderController: {
    group: "ordering", ucs: ["UC002"],
    desc: "Creates online orders of a signed-in customer.",
    attrs: [["currentCustomer", "M_Customer", "Signed-in customer."], ["discountValidator", "C_DiscountValidator", "Applies discount codes (UC016)."]],
    methods: [
      ["getCheckoutOptions()", "None", "CheckoutOptions", pub, "Returns the active branches and the delivery fee."],
      ["previewDiscount(code, subtotal)", "code: string, subtotal: int", "AppliedDiscount", pub, "Checks a code before the order is confirmed, through the discount validator."],
      ["placeOrder(orderRequest)", "orderRequest: OrderRequest", "M_Order", pub, "Validates branch, items and city, prices the items, applies the code and fee, creates the order with history, usage and audit entry."],
      ["checkItemsAndCity()", "None", "boolean", pri, "Checks that every item is active and available online and, for delivery, that the delivery city is recognised as Hanoi."],
      ["calculatePrices()", "None", "int", pri, "Computes line totals and the subtotal from the size prices."],
      ["addDeliveryFee()", "None", "int", pri, "Adds the delivery fee for delivery orders."],
    ],
  },
  C_DiscountValidator: {
    group: "ordering", ucs: ["UC016"],
    desc: "Applies the discount rules shared by UC002 and UC003.",
    attrs: [],
    methods: [
      ["validate(code, customer, subtotal)", "code: string, customer: M_Customer, subtotal: int", "AppliedDiscount", pub, "Checks that the code exists, is active and in its period, the minimum is met and the rank is eligible; returns the discount amount or the reason the code is refused."],
      ["computeDiscount(subtotal)", "subtotal: int", "int", pri, "Computes a percentage or fixed discount, never above the subtotal."],
    ],
  },
  C_CustomerOrderController: {
    group: "ordering", ucs: ["UC017", "UC018"],
    desc: "Shows the orders of the signed-in customer and cancels them while preparing.",
    attrs: [["currentCustomer", "M_Customer", "Signed-in customer."]],
    methods: [
      ["listMyOrders()", "None", "List<M_Order>", pub, "Returns the customer's orders."],
      ["getMyOrder(orderId)", "orderId: int", "M_Order", pub, "Returns one order of the customer."],
      ["cancelMyOrder(orderId)", "orderId: int", "M_Order", pub, "Cancels the order if it is the customer's and still preparing; records history and audit."],
    ],
  },
  C_MembershipController: {
    group: "membership", ucs: ["UC019"],
    desc: "Provides the membership summary and point history.",
    attrs: [["currentCustomer", "M_Customer", "Signed-in customer."]],
    methods: [
      ["getSummary()", "None", "MembershipSummary", pub, "Returns rank, points and the next rank."],
      ["getPointHistory()", "None", "List<M_CustomerPointLedger>", pub, "Returns the point awards."],
      ["listAvailableOffers()", "None", "List<M_Discount>", pub, "Returns the active discount codes that the customer's rank may use."],
    ],
  },
  C_NotificationController: {
    group: "membership", ucs: ["UC020"],
    desc: "Lists and marks the customer's notifications.",
    attrs: [["currentCustomer", "M_Customer", "Signed-in customer."]],
    methods: [
      ["listMyNotifications()", "None", "List<M_CustomerNotification>", pub, "Returns the notifications."],
      ["markAllRead()", "None", "int", pub, "Marks them as read."],
    ],
  },
  C_LoyaltyController: {
    group: "membership", ucs: ["UC005", "UC008"],
    desc: "Awards loyalty points when an order of a member is completed (Award Loyalty Points interaction).",
    attrs: [["vndPerPoint", "int", "VND of the eligible amount that earn one point (1,000)."]],
    methods: [
      ["awardPoints(order)", "order: M_Order", "None", pub, "Adds a ledger entry, updates the balance and rank, notifies a rank-up and marks the order as awarded; does nothing if already awarded."],
      ["calculatePoints(order)", "order: M_Order", "int", pri, "One point per full VND 1,000 of the eligible amount, excluding the delivery fee and free items."],
    ],
  },
  C_StaffOrderController: {
    group: "store", ucs: ["UC003"],
    desc: "Creates staff-assisted orders at the counter or by phone.",
    attrs: [["currentEmployee", "M_Employee", "Signed-in staff member."], ["discountValidator", "C_DiscountValidator", "Applies discount codes (UC016)."], ["memberLookup", "C_MemberLookupController", "Finds members (UC021)."]],
    methods: [
      ["getInStoreProducts()", "None", "List<M_Product>", pub, "Returns the products sold at the counter."],
      ["lookUpMember(phone)", "phone: string", "MemberInfo", pub, "Delegates to the member lookup."],
      ["createOrder(orderRequest)", "orderRequest: OrderRequest", "M_Order", pub, "Validates items and delivery, requires a member for a code, computes the total and creates the order with history, usage and audit entry."],
      ["checkItemsAndDelivery()", "None", "boolean", pri, "Checks in-store availability and the delivery details."],
      ["requireMember()", "None", "boolean", pri, "Refuses a discount code when no member is identified."],
      ["calculateTotal()", "None", "int", pri, "Computes subtotal, discount, delivery fee and total."],
    ],
  },
  C_MemberLookupController: {
    group: "store", ucs: ["UC021"],
    desc: "Finds a member by phone number for staff.",
    attrs: [],
    methods: [
      ["lookUp(phone)", "phone: string", "MemberInfo", pub, "Returns name, rank and points of the active member, or ``member not found''."],
    ],
  },
  C_OrderStatusController: {
    group: "store", ucs: ["UC008"],
    desc: "Lists the branch's orders and changes their status.",
    attrs: [["currentEmployee", "M_Employee", "Signed-in staff member."], ["loyalty", "C_LoyaltyController", "Awards points on completion."]],
    methods: [
      ["listOrders()", "None", "List<M_Order>", pub, "Returns the orders of the employee's branch."],
      ["updateStatus(orderId, newStatus)", "orderId: int, newStatus: string", "M_Order", pub, "Checks branch and transition, applies the change and its effects (notification, delivery record, completion, points) and records history and audit."],
      ["checkTransition(from, to)", "from: string, to: string", "boolean", pri, "Allows preparing $\\rightarrow$ ready or cancelled, and ready $\\rightarrow$ completed for pickup orders."],
    ],
  },
  C_BottleExchangeController: {
    group: "store", ucs: ["UC010", "UC038"],
    desc: "Processes bottle exchanges and lists their history.",
    attrs: [["currentEmployee", "M_Employee", "Signed-in employee."]],
    methods: [
      ["getRewardProducts()", "None", "List<M_Product>", pub, "Returns the bottled reward products."],
      ["processExchange(request)", "request: ExchangeRequest", "M_BottleExchangeRecord", pub, "Checks the bottles and product, finds the member if a phone is given, computes the reward and records the exchange and audit entry."],
      ["checkMultipleOfFive(bottles)", "bottles: int", "boolean", pri, "Accepts only positive multiples of five."],
      ["calculateReward(bottles)", "bottles: int", "int", pri, "One free bottled product per five returned bottles."],
      ["listExchanges()", "None", "List<M_BottleExchangeRecord>", pub, "Returns the exchanges of all branches, newest first (Admin)."],
    ],
  },
  C_DeliveryStatusController: {
    group: "delivery", ucs: ["UC005"],
    desc: "Lets a shipper update the status of assigned deliveries.",
    attrs: [["currentShipper", "M_Employee", "Signed-in shipper."], ["loyalty", "C_LoyaltyController", "Awards points on delivery."]],
    methods: [
      ["listAssigned()", "None", "List<M_Delivery>", pub, "Returns the deliveries assigned to the shipper."],
      ["updateDelivery(id, action, reason)", "id: int, action: string, reason: string", "M_Delivery", pub, "Checks ownership and the allowed step, applies pick up, start, delivered (completes the order and awards points) or failed (notifies the member) and records history and audit."],
    ],
  },
  C_AssignDeliveryController: {
    group: "delivery", ucs: ["UC009"],
    desc: "Lets a manager assign and reassign shippers.",
    attrs: [["currentEmployee", "M_Employee", "Signed-in manager or admin."]],
    methods: [
      ["listDeliveries()", "None", "List<M_Delivery>", pub, "Returns the deliveries in the user's scope."],
      ["assignShipper(deliveryId, shipperId)", "deliveryId: int, shipperId: int", "M_Delivery", pub, "Checks the delivery state and that the shipper is active in the branch, assigns, and records history and audit."],
    ],
  },
  C_DiscountCodeController: {
    group: "admin", ucs: ["UC004", "UC022"],
    desc: "Creates and updates discount codes.",
    attrs: [],
    methods: [
      ["loadPage()", "None", "DiscountPageData", pub, "Returns the codes and the ranks to choose from."],
      ["createCode(codeData)", "codeData: DiscountData", "M_Discount", pub, "Validates, rejects a duplicate code and creates it with its eligible ranks."],
      ["updateCode(id, changes)", "id: int, changes: DiscountData", "M_Discount", pub, "Validates and saves the changes."],
      ["normaliseAndValidate(codeData)", "codeData: DiscountData", "List<string>", pri, "Upper-cases the code and checks value, minimum and dates."],
    ],
  },
  C_ProductController: {
    group: "admin", ucs: ["UC023", "UC024", "UC025"],
    desc: "Creates, updates and deletes products.",
    attrs: [],
    methods: [
      ["listProducts()", "None", "List<M_Product>", pub, "Returns all products."],
      ["createProduct(productData)", "productData: ProductData", "M_Product", pub, "Validates and creates a product with an audit entry."],
      ["updateProduct(id, changes)", "id: int, changes: ProductData", "M_Product", pub, "Saves the changes with an audit entry."],
      ["deleteProduct(id)", "id: int", "boolean", pub, "Deletes a product."],
    ],
  },
  C_CategoryController: {
    group: "admin", ucs: ["UC026", "UC027", "UC028"],
    desc: "Creates, updates and deletes categories.",
    attrs: [],
    methods: [
      ["listCategories()", "None", "List<M_Category>", pub, "Returns all categories."],
      ["createCategory(categoryData)", "categoryData: CategoryData", "M_Category", pub, "Creates a category with an audit entry."],
      ["updateCategory(id, changes)", "id: int, changes: CategoryData", "M_Category", pub, "Saves the changes with an audit entry."],
      ["deleteCategory(id)", "id: int", "boolean", pub, "Deletes a category."],
    ],
  },
  C_BranchController: {
    group: "admin", ucs: ["UC029", "UC030"],
    desc: "Creates and updates branches.",
    attrs: [],
    methods: [
      ["listBranches()", "None", "List<M_Branch>", pub, "Returns all branches."],
      ["createBranch(branchData)", "branchData: BranchData", "M_Branch", pub, "Rejects a duplicate code and creates the branch with an audit entry."],
      ["updateBranch(id, changes)", "id: int, changes: BranchData", "M_Branch", pub, "Saves the changes with an audit entry."],
    ],
  },
  C_EmployeeController: {
    group: "admin", ucs: ["UC031", "UC032"],
    desc: "Creates and updates employee accounts within the user's scope.",
    attrs: [["currentEmployee", "M_Employee", "Signed-in manager or admin."]],
    methods: [
      ["listEmployees()", "None", "List<M_Employee>", pub, "Returns the employees in scope."],
      ["createEmployee(employeeData)", "employeeData: EmployeeData", "M_Employee", pub, "Checks the allowed role and branch, rejects a duplicate username and creates the account with an audit entry."],
      ["updateEmployee(id, changes)", "id: int, changes: EmployeeData", "M_Employee", pub, "Checks scope and saves the changes with an audit entry."],
      ["resolveManageableRole(role)", "role: string", "M_Role", pri, "A manager may manage only Staff and Shipper accounts."],
      ["resolveManageableBranch(branchId)", "branchId: int", "M_Branch", pri, "A manager may manage only their own branch."],
    ],
  },
  C_TargetController: {
    group: "admin", ucs: ["UC033", "UC034"],
    desc: "Creates and updates role and branch target policies.",
    attrs: [],
    methods: [
      ["listTargets()", "None", "TargetPolicies", pub, "Returns the role policies and the branch policies."],
      ["createTarget(kind, targetData)", "kind: string, targetData: TargetData", "M_RoleTargetPolicy | M_BranchTargetPolicy", pub, "Creates a role or branch policy; one per role or branch."],
      ["updateTarget(kind, id, changes)", "kind: string, id: int, changes: TargetData", "M_RoleTargetPolicy | M_BranchTargetPolicy", pub, "Saves the changes."],
    ],
  },
  C_SystemSettingsController: {
    group: "admin", ucs: ["UC035"],
    desc: "Reads and updates the system settings.",
    attrs: [],
    methods: [
      ["getSettings()", "None", "M_SystemSetting", pub, "Returns the settings; the public part is also used by the home page."],
      ["updateSettings(changes)", "changes: SettingsData", "M_SystemSetting", pub, "Validates and saves the settings."],
    ],
  },
  C_DashboardController: {
    group: "admin", ucs: ["UC036"],
    desc: "Computes the figures of the business dashboard.",
    attrs: [["currentEmployee", "M_Employee", "Signed-in manager or admin."]],
    methods: [
      ["getSummary(branchId)", "branchId: int | null", "DashboardData", pub, "Returns order and revenue figures, revenue by day, delivery outcomes, staff performance of the month and target progress in scope."],
      ["calculateCommission(employee)", "employee: M_Employee", "int", pri, "Applies the role policy to the employee's results."],
      ["calculateBranchBonus(branch)", "branch: M_Branch", "int", pri, "Applies the branch policy to the branch's results."],
    ],
  },
  C_AuditLogController: {
    group: "admin", ucs: ["UC037"],
    desc: "Lists audit log entries in the user's scope.",
    attrs: [["currentEmployee", "M_Employee", "Signed-in manager or admin."]],
    methods: [
      ["listAuditLogs(filter)", "filter: LogFilter", "List<M_AuditLog>", pub, "Returns the entries of the manager's branch, or of all branches for Admin."],
    ],
  },
};

export const VIEW_GROUPS = {
  public: "Public and common screens", customer: "Customer screens", staff: "Staff screens",
  shipper: "Shipper screens", admin: "Manager and Admin screens",
};
export const CONTROL_GROUPS = {
  account: "Account and access", ordering: "Online ordering", membership: "Membership",
  store: "Store operations", delivery: "Delivery", admin: "Administration and reporting",
};

// Analysis class (section 3.4) -> design classes (L08: many-to-many mapping)
export const ANALYSIS_MAP = [
  ["RegistrationPage", "V_RegistrationForm"],
  ["LoginPage", "V_LoginForm"],
  ["AppHeader", "V_AppHeader"],
  ["ProtectedPage", "V_ProtectedRoute"],
  ["CheckoutPage", "V_CheckoutPage"],
  ["POSOrderScreen", "V_POSOrderScreen"],
  ["OrderStatusScreen", "V_OrderStatusScreen"],
  ["BottleExchangeScreen", "V_BottleExchangeScreen"],
  ["ShipperDeliveryScreen", "V_ShipperDeliveryScreen"],
  ["DeliveryBoard", "V_DeliveryBoard"],
  ["DiscountCodePage", "V_DiscountCodePage"],
  ["RegisterController", "C_RegisterController"],
  ["LoginController", "C_LoginController, C_AccessGuard"],
  ["SessionController", "C_SessionController"],
  ["PlaceOrderController", "C_PlaceOrderController"],
  ["StaffOrderController", "C_StaffOrderController"],
  ["OrderStatusController", "C_OrderStatusController, C_AccessGuard"],
  ["BottleExchangeController", "C_BottleExchangeController"],
  ["DeliveryStatusController", "C_DeliveryStatusController"],
  ["AssignDeliveryController", "C_AssignDeliveryController"],
  ["DiscountCodeController", "C_DiscountCodeController"],
  ["DiscountValidator", "C_DiscountValidator"],
  ["MemberLookupController", "C_MemberLookupController"],
  ["LoyaltyController", "C_LoyaltyController"],
  ["Customer", "M_Customer"],
  ["Employee", "M_Employee, M_Role"],
  ["MembershipRank", "M_MembershipRank"],
  ["RefreshToken", "M_RefreshToken"],
  ["Notification", "M_CustomerNotification"],
  ["Branch", "M_Branch"],
  ["Product", "M_Product, M_Category"],
  ["Order", "M_Order, M_OrderItem, M_OrderStatusHistory"],
  ["Delivery", "M_Delivery, M_DeliveryStatusHistory"],
  ["DiscountCode", "M_Discount, M_DiscountRankEligibility, M_CustomerDiscountUsage"],
  ["PointLedger", "M_CustomerPointLedger"],
  ["BottleExchange", "M_BottleExchangeRecord"],
  ["AuditLog", "M_AuditLog"],
];
