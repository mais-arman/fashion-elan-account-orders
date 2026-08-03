export const APP_EVENTS = {
  USER_LOGGED_IN: 'elan:user-logged-in',
  USER_REGISTERED: 'elan:user-registered',
  USER_LOGGED_OUT: 'elan:user-logged-out',

  PROFILE_UPDATED: 'elan:profile-updated',

  NAVIGATE: 'elan:navigate',

  ORDER_COMPLETED: 'elan:order-completed',
  ORDER_HISTORY_UPDATED:
    'elan:order-history-updated',

  WISHLIST_ITEM_ADDED:
    'elan:wishlist-item-added',
  WISHLIST_ITEM_REMOVED:
    'elan:wishlist-item-removed',
  WISHLIST_UPDATED: 'elan:wishlist-updated',

  ADD_TO_CART: 'elan:add-to-cart',
  REVIEW_SUBMITTED: 'elan:review-submitted',
} as const;