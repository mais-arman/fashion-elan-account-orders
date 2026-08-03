export interface ProfileFormValues {
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth: string;
  avatarUrl: string;
}

export type ProfileFieldName =
  keyof ProfileFormValues;

export type ProfileValidationErrors =
  Partial<Record<ProfileFieldName, string>>;

export interface ProfileValidationResult {
  isValid: boolean;
  errors: ProfileValidationErrors;
}

const NAME_PATTERN =
  /^[\p{L}\p{M}' -]+$/u;

const PHONE_PATTERN =
  /^\+?[0-9\s\-()]{7,20}$/;

export function validateProfileForm(
  values: ProfileFormValues,
): ProfileValidationResult {
  const errors: ProfileValidationErrors = {};

  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const phone = values.phone.trim();
  const dateOfBirth = values.dateOfBirth.trim();
  const avatarUrl = values.avatarUrl.trim();

  if (!firstName) {
    errors.firstName = 'First name is required.';
  } else if (firstName.length < 2) {
    errors.firstName =
      'First name must contain at least 2 characters.';
  } else if (!NAME_PATTERN.test(firstName)) {
    errors.firstName =
      'First name contains unsupported characters.';
  }

  if (!lastName) {
    errors.lastName = 'Last name is required.';
  } else if (lastName.length < 2) {
    errors.lastName =
      'Last name must contain at least 2 characters.';
  } else if (!NAME_PATTERN.test(lastName)) {
    errors.lastName =
      'Last name contains unsupported characters.';
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone =
      'Enter a valid phone number.';
  }

  if (dateOfBirth) {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();

    if (Number.isNaN(birthDate.getTime())) {
      errors.dateOfBirth =
        'Enter a valid date of birth.';
    } else if (birthDate > today) {
      errors.dateOfBirth =
        'Date of birth cannot be in the future.';
    }
  }

  if (avatarUrl) {
    try {
      const url = new URL(avatarUrl);

      if (
        url.protocol !== 'http:' &&
        url.protocol !== 'https:'
      ) {
        errors.avatarUrl =
          'Avatar URL must use HTTP or HTTPS.';
      }
    } catch (error: unknown) {
      errors.avatarUrl =
        'Enter a valid avatar URL.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}