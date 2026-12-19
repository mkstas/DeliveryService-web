export type PagedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type Permission = {
  id: string;
  displayName: string;
};

export type Role = {
  id: string;
  name: string;
  isBuiltIn: boolean;
  permissions: Permission[];
};

export type UserRole = {
  id: string;
  name: string;
};

export type User = {
  id: string;
  emailAddress: string;
  name: string;
  imageUrl: string | null;
  restaurantId: string | null;
  roles: UserRole[];
};

export type RestaurantAddress = {
  id: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type RestaurantAddressOption = RestaurantAddress & {
  distanceKmToClient: number | null;
  isRecommended: boolean;
};

export type RestaurantUser = {
  id: string;
  emailAddress: string;
  name: string;
  imageUrl: string | null;
};

export type Ingredient = {
  id: string;
  name: string;
};

export type Restaurant = {
  id: string;
  name: string;
  imageUrl: string | null;
  addresses: RestaurantAddress[];
  users: RestaurantUser[];
};

export type Category = {
  id: string;
  name: string;
};

export type Specification = {
  id: string;
  name: string;
};

export type DishSpecification = {
  id: string;
  dishId: string;
  specificationId: string;
  value: string;
};

export type DishIngredient = {
  id: string;
  ingredientId: string;
  name: string;
};

export type Dish = {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  price: number;
  description: string | null;
  imageUrl: string | null;
  specifications: DishSpecification[];
  ingredients: DishIngredient[];
};

export type DishFilters = {
  minPrice?: number;
  maxPrice?: number;
  categoryId?: string;
  restaurantIds: string[];
  ingredientIds: string[];
};

export type CartItem = {
  id: string;
  dishId: string;
  dishName: string;
  dishPrice: number;
  dishImageUrl: string | null;
  restaurantId: string;
  restaurantName: string;
  quantity: number;
};

export type OrderDish = {
  dishId: string;
  quantity: number;
};

export type OrderItem = {
  dishId: string;
  dishName: string;
  unitPrice: number;
  quantity: number;
};

export type OrderRouteStop = {
  restaurantId: string | null;
  restaurantAddressId: string | null;
  address: string;
  latitude: number;
  longitude: number;
  kind: string;
};

export type OrderPart = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  status: string;
  assignedRestaurantAddressId: string | null;
  recommendedRestaurantAddressId: string | null;
  items: OrderItem[];
  availableAddresses: RestaurantAddressOption[];
};

export type Order = {
  id: string;
  userId: string;
  status: string;
  address: string;
  deliveryLatitude: number | null;
  deliveryLongitude: number | null;
  cost: number;
  details: OrderDish[] | null;
  comment: string | null;
  cardNumber: string | null;
  createdAt: string;
  estimatedDeliveryMinutes: number | null;
  totalDistanceKm: number | null;
  route: OrderRouteStop[] | null;
  parts: OrderPart[];
};
