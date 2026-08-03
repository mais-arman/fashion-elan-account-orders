export type AddressType =
  | 'home'
  | 'work'
  | 'other';

export interface Address {
  id: string;
  label: string;
  type: AddressType;
  recipientName: string;
  phone: string;
  country: string;
  city: string;
  street: string;
  building: string;
  postalCode: string;
  notes: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AddressInput = Omit<
  Address,
  'id' | 'createdAt' | 'updatedAt'
>;