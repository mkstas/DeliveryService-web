export type CreateRestaurantData = {
  name: string;
  imageUrl: string | null;
};

export type UpdateRestaurantData = {
  name: string;
  imageUrl: string | null;
};

export type UploadRestaurantImageData = {
  id: string;
  file: File;
};

export type AddRestaurantUserData = {
  restaurantId: string;
  emailAddress: string;
};

export type RemoveRestaurantUserData = {
  restaurantId: string;
  userId: string;
};

export type AddRestaurantAddressData = {
  restaurantId: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type UpdateRestaurantAddressData = {
  address: string;
  latitude: number;
  longitude: number;
};

export type RemoveRestaurantAddressData = {
  restaurantId: string;
  addressId: string;
};
