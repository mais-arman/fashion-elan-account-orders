export interface ValidationResult {
  valid: boolean;
  message: string;
}

export function validateFullName(
  value: string,
): ValidationResult {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    return {
      valid: false,
      message: 'Full name is required.',
    };
  }

  if (normalizedValue.length < 3) {
    return {
      valid: false,
      message:
        'Full name must contain at least 3 characters.',
    };
  }

  return {
    valid: true,
    message: '',
  };
}

export function validateEmail(
  value: string,
): ValidationResult {
  const normalizedValue = value.trim().toLowerCase();

  if (!normalizedValue) {
    return {
      valid: false,
      message: 'Email address is required.',
    };
  }

  const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!emailPattern.test(normalizedValue)) {
    return {
      valid: false,
      message: 'Enter a valid email address.',
    };
  }

  return {
    valid: true,
    message: '',
  };
}

export function validatePassword(
  value: string,
): ValidationResult {
  if (!value) {
    return {
      valid: false,
      message: 'Password is required.',
    };
  }

  if (value.length < 8) {
    return {
      valid: false,
      message:
        'Password must contain at least 8 characters.',
    };
  }

  if (!/[a-z]/.test(value)) {
    return {
      valid: false,
      message:
        'Password must contain a lowercase letter.',
    };
  }

  if (!/[A-Z]/.test(value)) {
    return {
      valid: false,
      message:
        'Password must contain an uppercase letter.',
    };
  }

  if (!/\d/.test(value)) {
    return {
      valid: false,
      message: 'Password must contain a number.',
    };
  }

  return {
    valid: true,
    message: '',
  };
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): ValidationResult {
  if (!confirmation) {
    return {
      valid: false,
      message: 'Confirm your password.',
    };
  }

  if (password !== confirmation) {
    return {
      valid: false,
      message: 'Passwords do not match.',
    };
  }

  return {
    valid: true,
    message: '',
  };
}