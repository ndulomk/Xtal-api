export enum ActivityType {
  // User Activities
  USER_LOGIN = "user_login",
  USER_LOGIN_GOOGLE = "user_login_google",
  USER_LOGOUT = "user_logout",
  USER_REGISTRATION = "user_registration",
  PASSWORD_CHANGE = "password_change",
  PROFILE_UPDATE = "profile_update",
  USER_VERIFIED = "user_verified",
  USER_SUSPENDED = "user_suspended",
  USER_DELETED = "user_deleted",
  USER_ROLE_CHANGED = "user_role_changed",
  
  // Session Activities
  SESSION_CREATED = "session_created",
  SESSION_EXPIRED = "session_expired",
  SESSION_REVOKED = "session_revoked",
  SESSION_ACTIVITY = "session_activity",
  
  // Navigation
  PAGE_VIEW = "page_view",
  SEARCH_PERFORMED = "search_performed",
  CATEGORY_VIEW = "category_view",
  
  // Product Activities (CRUD)
  PRODUCT_CREATED = "product_created",
  PRODUCT_UPDATED = "product_updated",
  PRODUCT_DELETED = "product_deleted",
  PRODUCT_VIEW = "product_view",
  PRODUCT_CLICK = "product_click",
  PRODUCT_STATUS_CHANGED = "product_status_changed",
  PRODUCT_PROMOTED = "product_promoted",
  PRODUCT_IMPORTED = "product_imported",
  
  // Product Interactions
  ADD_TO_WISHLIST = "add_to_wishlist",
  REMOVE_FROM_WISHLIST = "remove_from_wishlist",
  PRODUCT_SHARE = "product_share",
  REVIEW_SUBMITTED = "review_submitted",
  REVIEW_HELPFUL = "review_helpful",
  
  // Product Images
  PRODUCT_IMAGE_ADDED = "product_image_added",
  PRODUCT_IMAGE_REMOVED = "product_image_removed",
  PRODUCT_IMAGE_UPDATED = "product_image_updated",
  
  // Product Variants
  VARIANT_CREATED = "variant_created",
  VARIANT_UPDATED = "variant_updated",
  VARIANT_DELETED = "variant_deleted",
  
  // Stock Management
  STOCK_UPDATED = "stock_updated",
  STOCK_LOW = "stock_low",
  STOCK_REPLENISHED = "stock_replenished",
  STOCK_RESERVED = "stock_reserved",
  STOCK_RELEASED = "stock_released",
  
  // Price History
  PRICE_CHANGED = "price_changed",
  
  // Cart Activities
  ADD_TO_CART = "add_to_cart",
  REMOVE_FROM_CART = "remove_from_cart",
  UPDATE_CART_QUANTITY = "update_cart_quantity",
  CART_ABANDONED = "cart_abandoned",
  CART_RECOVERED = "cart_recovered",
  CART_CREATED = "cart_created",
  CART_EXPIRED = "cart_expired",
  CART_CONVERTED = "cart_converted",
  
  // Order Activities
  ORDER_CREATED = "order_created",
  ORDER_UPDATED = "order_updated",
  ORDER_CANCELLED = "order_cancelled",
  ORDER_COMPLETED = "order_completed",
  ORDER_STATUS_CHANGED = "order_status_changed",
  ORDER_ITEM_ADDED = "order_item_added",
  ORDER_ITEM_REMOVED = "order_item_removed",
  
  // Payment Activities
  PAYMENT_ATTEMPT = "payment_attempt",
  PAYMENT_SUCCESS = "payment_success",
  PAYMENT_FAILED = "payment_failed",
  PAYMENT_REFUNDED = "payment_refunded",
  PAYMENT_METHOD_ADDED = "payment_method_added",
  PAYMENT_METHOD_REMOVED = "payment_method_removed",
  PAYMENT_EXPIRED = "payment_expired",
  
  // Loja (Store) Activities
  LOJA_CREATED = "loja_created",
  LOJA_UPDATED = "loja_updated",
  LOJA_DELETED = "loja_deleted",
  LOJA_APPROVED = "loja_approved",
  LOJA_REJECTED = "loja_rejected",
  LOJA_STATUS_CHANGED = "loja_status_changed",
  LOJA_SUSPENDED = "loja_suspended",
  LOJA_REACTIVATED = "loja_reactivated",
  
  // Store Reviews
  STORE_REVIEW_CREATED = "store_review_created",
  STORE_REVIEW_UPDATED = "store_review_updated",
  STORE_REVIEW_DELETED = "store_review_deleted",
  STORE_REVIEW_REPLIED = "store_review_replied",
  
  // Category Activities
  CATEGORY_CREATED = "category_created",
  CATEGORY_UPDATED = "category_updated",
  CATEGORY_DELETED = "category_deleted",
  CATEGORY_STATUS_CHANGED = "category_status_changed",
  
  // Filter Activities
  FILTER_OPTION_CREATED = "filter_option_created",
  FILTER_OPTION_UPDATED = "filter_option_updated",
  FILTER_OPTION_DELETED = "filter_option_deleted",
  
  // Coupon Activities
  COUPON_CREATED = "coupon_created",
  COUPON_UPDATED = "coupon_updated",
  COUPON_DELETED = "coupon_deleted",
  COUPON_APPLIED = "coupon_applied",
  COUPON_EXPIRED = "coupon_expired",
  
  // Messaging Activities
  MESSAGE_SENT = "message_sent",
  MESSAGE_READ = "message_read",
  MESSAGE_DELETED = "message_deleted",
  
  // Notification Activities
  NOTIFICATION_SENT = "notification_sent",
  NOTIFICATION_READ = "notification_read",
  NOTIFICATION_READ_ALL = "notification_read_all",
  NOTIFICATION_DELETED = "notification_deleted",
  
  // Product Selections
  SELECTION_CREATED = "selection_created",
  SELECTION_UPDATED = "selection_updated",
  SELECTION_DELETED = "selection_deleted",
  SELECTION_EXPIRED = "selection_expired",
  
  // Role & Permission Activities
  ROLE_CREATED = "role_created",
  ROLE_UPDATED = "role_updated",
  ROLE_DELETED = "role_deleted",
  PERMISSION_GRANTED = "permission_granted",
  PERMISSION_REVOKED = "permission_revoked",
  
  // Wallet Activities
  WALLET_CREATED = "wallet_created",
  WALLET_UPDATED = "wallet_updated",
  WALLET_BALANCE_CHANGED = "wallet_balance_changed",
  
  // Transaction Activities
  TRANSACTION_CREATED = "transaction_created",
  TRANSACTION_UPDATED = "transaction_updated",
  TRANSACTION_STATUS_CHANGED = "transaction_status_changed",
  TRANSACTION_REFUNDED = "transaction_refunded",
  
  // Payment Gateway Activities
  PAYMENT_GATEWAY_CREATED = "payment_gateway_created",
  PAYMENT_GATEWAY_UPDATED = "payment_gateway_updated",
  PAYMENT_GATEWAY_DELETED = "payment_gateway_deleted",
  PAYMENT_QR_GENERATED = "payment_qr_generated",
  
  // System Activities
  ERROR_OCCURRED = "error_occurred",
  API_CALL = "api_call",
  DATA_EXPORT = "data_export",
  DATA_IMPORT = "data_import",
  SYSTEM_BACKUP = "system_backup",
  CACHE_CLEARED = "cache_cleared",
  MAINTENANCE_MODE = "maintenance_mode"
}

export enum EntityType {
  USER = "user",
  SESSION = "session",
  PRODUCT = "product",
  CATEGORY = "category",
  CART = "cart",
  ORDER = "order",
  PAYMENT = "payment",
  PAGE = "page",
  SEARCH = "search",
  LOJA = "loja",
  NOTIFICATION = "notification",
  ROLE = "role",
  PERMISSION = "permission",
  IMAGE = "image",
  VARIANT = "variant",
  STOCK = "stock",
  REVIEW = "review",
  COUPON = "coupon",
  MESSAGE = "message",
  WALLET = "wallet",
  TRANSACTION = "transaction",
  FILTER = "filter",
  SELECTION = "selection",
  ADDRESS = "address",
  SHIPPING = "shipping",
  TAX = "tax",
  SETTING = "setting"
}