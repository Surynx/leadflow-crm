export const ERROR_MESSAGES = {
  COMMON: {
    INTERNAL_SERVER_ERROR: 'Internal server error',
  },
  AUTH: {
    INVALID_EMAIL: 'Please provide a valid email address',
    PASSWORD_REQUIRED: 'Password is required',
    INVALID_CREDENTIALS: 'Invalid email or password',
    TOKEN_REQUIRED: 'Authentication token is required',
    TOKEN_INVALID: 'Invalid or expired token',
    USER_INACTIVE_OR_MISSING: 'User account is inactive or no longer exists',
  },
  ROLE: {
    ADMIN_REQUIRED: 'Admin access required',
    STAFF_REQUIRED: 'Staff access required',
  },
  WEBSITE: {
    INVALID_ID: 'Invalid website ID',
    NAME_REQUIRED: 'Website name is required',
    INVALID_URL: 'Please provide a valid URL (http:// or https://)',
    NOT_FOUND: 'Website not found',
    ALREADY_EXISTS: 'A website with this name already exists',
    HAS_LEADS: 'Cannot delete website with existing leads. Deactivate it instead.',
  },
};
