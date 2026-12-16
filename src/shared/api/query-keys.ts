export const queryKeys = {
  permissions: ['permissions'] as const,
  myPermissions: ['my_permissions'] as const,
  roles: ['roles'] as const,
  user: {
    me: ['user_me'] as const,
    all: ['user_all'] as const,
  },
  myRestaurant: ['my_restaurant'] as const,
  restaurants: ['restaurants'] as const,
  categories: ['categories'] as const,
  ingredients: ['ingredients'] as const,
  specifications: ['specifications'] as const,
  dishes: ['dishes'] as const,
  dishSpecifications: ['dish_specifications'] as const,
  orders: ['orders'] as const,
  cartItems: ['cart_items'] as const,
  anonymousCartItems: ['anonymous_cart_items'] as const,
};
