export type UpdateMyRestaurantData = {
  name: string;
  imageUrl: string | null;
};

export type AddMyRestaurantAddressData = {
  address: string;
  latitude: number;
  longitude: number;
};

export type UpdateMyRestaurantAddressData = {
  address: string;
  latitude: number;
  longitude: number;
};

export type CreateMyDishData = {
  categoryId: string;
  name: string;
  price: number;
  description: string | null;
  imageUrl: string | null;
};

export type CreateMyDishSpecificationData = {
  dishId: string;
  specificationId: string;
  value: string;
};

export type UpdateMyDishSpecificationData = {
  value: string;
};
