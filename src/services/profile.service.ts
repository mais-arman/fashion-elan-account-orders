import type {
  Address,
  AddressInput,
} from '../models/address.model';

import type {
  CustomerProfile,
  EditableCustomerProfile,
  ProfileUpdateResult,
} from '../models/profile.model';

import { authService } from './auth.service';

type AuthUserRecord = {
  id?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  avatar?: string;
  createdAt?: string;
};

type AuthServiceReader = {
  getCurrentUser?: () => AuthUserRecord | null;
  currentUser?: AuthUserRecord | null;
};

const PROFILE_STORAGE_PREFIX = 'elan:profile:';

export type ProfileErrorCode =
  | 'NOT_AUTHENTICATED'
  | 'PROFILE_NOT_FOUND'
  | 'ADDRESS_NOT_FOUND'
  | 'INVALID_PROFILE'
  | 'STORAGE_ERROR';

export class ProfileError extends Error {
  readonly code: ProfileErrorCode;

  constructor(
    message: string,
    code: ProfileErrorCode,
  ) {
    super(message);
    
    this.name = 'ProfileError';
    this.code = code;
  }
}

export interface ProfileServiceContract {
  getProfile(): CustomerProfile;
  updateProfile(
    input: EditableCustomerProfile,
  ): ProfileUpdateResult;
  addAddress(input: AddressInput): Address;
  updateAddress(
    addressId: string,
    input: AddressInput,
  ): Address;
  removeAddress(addressId: string): void;
  setDefaultAddress(addressId: string): Address;
}

export class LocalProfileService
  implements ProfileServiceContract
{
  getProfile(): CustomerProfile {
    const authUser = this.getAuthenticatedUser();
    const storageKey = this.getStorageKey(authUser);

    try {
      const storedValue = localStorage.getItem(storageKey);

      if (!storedValue) {
        const profile = this.createInitialProfile(authUser);
        this.writeProfile(profile);

        return profile;
      }

      const parsedProfile =
        JSON.parse(storedValue) as CustomerProfile;

      return this.normalizeProfile(
        parsedProfile,
        authUser,
      );
    } catch (error: unknown) {
      if (error instanceof ProfileError) {
        throw error;
      }

      throw new ProfileError(
        'Unable to load the customer profile.',
        'STORAGE_ERROR',
      );
    }
  }

  updateProfile(
    input: EditableCustomerProfile,
  ): ProfileUpdateResult {
    const currentProfile = this.getProfile();
    const normalizedInput =
      this.normalizeProfileInput(input);

    const updatedFields =
      this.getUpdatedFields(
        currentProfile,
        normalizedInput,
      );

    const updatedProfile: CustomerProfile = {
      ...currentProfile,
      ...normalizedInput,
      updatedAt: new Date().toISOString(),
    };

    this.writeProfile(updatedProfile);

    return {
      profile: updatedProfile,
      updatedFields,
    };
  }

  addAddress(input: AddressInput): Address {
    const profile = this.getProfile();
    const now = new Date().toISOString();

    const shouldBecomeDefault =
      input.isDefault || profile.addresses.length === 0;

    const newAddress: Address = {
      ...this.normalizeAddressInput(input),
      id: crypto.randomUUID(),
      isDefault: shouldBecomeDefault,
      createdAt: now,
      updatedAt: now,
    };

    const currentAddresses = shouldBecomeDefault
      ? profile.addresses.map((address) => ({
          ...address,
          isDefault: false,
        }))
      : profile.addresses;

    const updatedProfile: CustomerProfile = {
      ...profile,
      addresses: [...currentAddresses, newAddress],
      updatedAt: now,
    };

    this.writeProfile(updatedProfile);

    return newAddress;
  }

  updateAddress(
    addressId: string,
    input: AddressInput,
  ): Address {
    const profile = this.getProfile();

    const existingAddress =
      profile.addresses.find(
        (address) => address.id === addressId,
      );

    if (!existingAddress) {
      throw new ProfileError(
        'The selected address could not be found.',
        'ADDRESS_NOT_FOUND',
      );
    }

    const normalizedInput =
      this.normalizeAddressInput(input);

    const updatedAddress: Address = {
      ...existingAddress,
      ...normalizedInput,
      id: existingAddress.id,
      createdAt: existingAddress.createdAt,
      updatedAt: new Date().toISOString(),
    };

    let updatedAddresses = profile.addresses.map(
      (address) =>
        address.id === addressId
          ? updatedAddress
          : address,
    );

    if (updatedAddress.isDefault) {
      updatedAddresses = updatedAddresses.map(
        (address) => ({
          ...address,
          isDefault:
            address.id === updatedAddress.id,
        }),
      );
    }

    if (
      !updatedAddresses.some(
        (address) => address.isDefault,
      ) &&
      updatedAddresses.length > 0
    ) {
      updatedAddresses[0] = {
        ...updatedAddresses[0],
        isDefault: true,
      };
    }

    this.writeProfile({
      ...profile,
      addresses: updatedAddresses,
      updatedAt: new Date().toISOString(),
    });

    return updatedAddress;
  }

  removeAddress(addressId: string): void {
    const profile = this.getProfile();

    const addressToRemove =
      profile.addresses.find(
        (address) => address.id === addressId,
      );

    if (!addressToRemove) {
      throw new ProfileError(
        'The selected address could not be found.',
        'ADDRESS_NOT_FOUND',
      );
    }

    const remainingAddresses =
      profile.addresses.filter(
        (address) => address.id !== addressId,
      );

    if (
      addressToRemove.isDefault &&
      remainingAddresses.length > 0
    ) {
      remainingAddresses[0] = {
        ...remainingAddresses[0],
        isDefault: true,
        updatedAt: new Date().toISOString(),
      };
    }

    this.writeProfile({
      ...profile,
      addresses: remainingAddresses,
      updatedAt: new Date().toISOString(),
    });
  }

  setDefaultAddress(addressId: string): Address {
    const profile = this.getProfile();

    const selectedAddress =
      profile.addresses.find(
        (address) => address.id === addressId,
      );

    if (!selectedAddress) {
      throw new ProfileError(
        'The selected address could not be found.',
        'ADDRESS_NOT_FOUND',
      );
    }

    const now = new Date().toISOString();

    const updatedAddresses =
      profile.addresses.map((address) => ({
        ...address,
        isDefault: address.id === addressId,
        updatedAt:
          address.id === addressId
            ? now
            : address.updatedAt,
      }));

    const defaultAddress =
      updatedAddresses.find(
        (address) => address.id === addressId,
      );

    if (!defaultAddress) {
      throw new ProfileError(
        'The selected address could not be updated.',
        'ADDRESS_NOT_FOUND',
      );
    }

    this.writeProfile({
      ...profile,
      addresses: updatedAddresses,
      updatedAt: now,
    });

    return defaultAddress;
  }

  private getAuthenticatedUser(): AuthUserRecord {
    const service =
      authService as unknown as AuthServiceReader;

    const authUser =
      typeof service.getCurrentUser === 'function'
        ? service.getCurrentUser()
        : service.currentUser ?? null;

    if (!authUser) {
      throw new ProfileError(
        'You must be signed in to access your profile.',
        'NOT_AUTHENTICATED',
      );
    }

    return authUser;
  }

  private createInitialProfile(
    authUser: AuthUserRecord,
  ): CustomerProfile {
    const nameParts =
      this.extractNameParts(authUser);

    const now = new Date().toISOString();

    return {
      userId: this.getUserIdentifier(authUser),
      firstName: nameParts.firstName,
      lastName: nameParts.lastName,
      email: authUser.email?.trim() ?? '',
      phone: authUser.phone?.trim() ?? '',
      dateOfBirth: '',
      avatarUrl:
        authUser.avatarUrl?.trim() ||
        authUser.avatar?.trim() ||
        '',
      addresses: [],
      createdAt:
        authUser.createdAt?.trim() || now,
      updatedAt: now,
    };
  }

  private normalizeProfile(
    profile: CustomerProfile,
    authUser: AuthUserRecord,
  ): CustomerProfile {
    const initialProfile =
      this.createInitialProfile(authUser);

    return {
      ...initialProfile,
      ...profile,
      userId: this.getUserIdentifier(authUser),
      email:
        authUser.email?.trim() ||
        profile.email?.trim() ||
        '',
      addresses: Array.isArray(profile.addresses)
        ? profile.addresses
        : [],
    };
  }

  private normalizeProfileInput(
    input: EditableCustomerProfile,
  ): EditableCustomerProfile {
    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const phone = input.phone.trim();
    const dateOfBirth = input.dateOfBirth.trim();
    const avatarUrl = input.avatarUrl.trim();

    if (!firstName) {
      throw new ProfileError(
        'First name is required.',
        'INVALID_PROFILE',
      );
    }

    if (!lastName) {
      throw new ProfileError(
        'Last name is required.',
        'INVALID_PROFILE',
      );
    }

    return {
      firstName,
      lastName,
      phone,
      dateOfBirth,
      avatarUrl,
    };
  }

  private normalizeAddressInput(
    input: AddressInput,
  ): AddressInput {
    const normalizedAddress: AddressInput = {
      label: input.label.trim(),
      type: input.type,
      recipientName:
        input.recipientName.trim(),
      phone: input.phone.trim(),
      country: input.country.trim(),
      city: input.city.trim(),
      street: input.street.trim(),
      building: input.building.trim(),
      postalCode: input.postalCode.trim(),
      notes: input.notes.trim(),
      isDefault: input.isDefault,
    };

    if (!normalizedAddress.label) {
      throw new ProfileError(
        'Address label is required.',
        'INVALID_PROFILE',
      );
    }

    if (!normalizedAddress.recipientName) {
      throw new ProfileError(
        'Recipient name is required.',
        'INVALID_PROFILE',
      );
    }

    if (!normalizedAddress.country) {
      throw new ProfileError(
        'Country is required.',
        'INVALID_PROFILE',
      );
    }

    if (!normalizedAddress.city) {
      throw new ProfileError(
        'City is required.',
        'INVALID_PROFILE',
      );
    }

    if (!normalizedAddress.street) {
      throw new ProfileError(
        'Street address is required.',
        'INVALID_PROFILE',
      );
    }

    return normalizedAddress;
  }

  private getUpdatedFields(
    profile: CustomerProfile,
    input: EditableCustomerProfile,
  ): Array<keyof EditableCustomerProfile> {
    const fields: Array<
      keyof EditableCustomerProfile
    > = [
      'firstName',
      'lastName',
      'phone',
      'dateOfBirth',
      'avatarUrl',
    ];

    return fields.filter(
      (field) => profile[field] !== input[field],
    );
  }

  private writeProfile(
    profile: CustomerProfile,
  ): void {
    try {
      localStorage.setItem(
        `${PROFILE_STORAGE_PREFIX}${profile.userId}`,
        JSON.stringify(profile),
      );
    } catch (error: unknown) {
      throw new ProfileError(
        'Unable to save the customer profile.',
        'STORAGE_ERROR',
      );
    }
  }

  private getStorageKey(
    authUser: AuthUserRecord,
  ): string {
    return `${PROFILE_STORAGE_PREFIX}${this.getUserIdentifier(
      authUser,
    )}`;
  }

  private getUserIdentifier(
    authUser: AuthUserRecord,
  ): string {
    const identifier =
      authUser.id?.trim() ||
      authUser.userId?.trim() ||
      authUser.email?.trim().toLowerCase();

    if (!identifier) {
      throw new ProfileError(
        'The authenticated user has no identifier.',
        'INVALID_PROFILE',
      );
    }

    return identifier;
  }

  private extractNameParts(
    authUser: AuthUserRecord,
  ): {
    firstName: string;
    lastName: string;
  } {
    if (
      authUser.firstName?.trim() ||
      authUser.lastName?.trim()
    ) {
      return {
        firstName:
          authUser.firstName?.trim() ?? '',
        lastName:
          authUser.lastName?.trim() ?? '',
      };
    }

    const fullName =
      authUser.fullName?.trim() ||
      authUser.name?.trim() ||
      '';

    const parts = fullName
      .split(/\s+/)
      .filter(Boolean);

    return {
      firstName: parts[0] ?? '',
      lastName: parts.slice(1).join(' '),
    };
  }
}

export const profileService =
  new LocalProfileService();