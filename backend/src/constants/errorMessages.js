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
  LEAD: {
    INVALID_ID: 'Invalid lead ID',
    NAME_REQUIRED: 'Lead name is required',
    INVALID_PHONE: 'Phone number must be exactly 10 digits',
    INVALID_EMAIL: 'Please provide a valid email address',
    WEBSITE_REQUIRED: 'Website is required',
    WEBSITE_NOT_FOUND: 'Selected website does not exist',
    WEBSITE_INACTIVE: 'Cannot assign a new lead to an inactive website',
    INVALID_STATUS: 'Invalid lead status',
    INVALID_SOURCE: 'Invalid lead source',
    INVALID_FOLLOW_UP_DATE: 'Invalid follow-up date',
    FOLLOW_UP_DATE_IN_PAST: 'Follow-up date cannot be in the past',
    NOT_FOUND: 'Lead not found',
  },
};
