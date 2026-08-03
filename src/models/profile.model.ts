import type { Address } from './address.model';

export interface CustomerProfile {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  avatarUrl: string;
  addresses: Address[];
  createdAt: string;
  updatedAt: string;
}

export type EditableCustomerProfile = Pick<
  CustomerProfile,
  | 'firstName'
  | 'lastName'
  | 'phone'
  | 'dateOfBirth'
  | 'avatarUrl'
>;

export interface ProfileUpdateResult {
  profile: CustomerProfile;
  updatedFields: Array<keyof EditableCustomerProfile>;
}