export const LEAD_STATUS_OPTIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'INTERESTED', label: 'Interested' },
  { value: 'CONVERTED', label: 'Converted' },
  { value: 'LOST', label: 'Lost' },
];

export const LEAD_SOURCE_OPTIONS = [
  { value: 'WEBSITE_FORM', label: 'Website form' },
  { value: 'CALL', label: 'Call' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'REFERRAL', label: 'Referral' },
];

export const LEAD_SOURCE_LABELS = Object.fromEntries(
  LEAD_SOURCE_OPTIONS.map((item) => [item.value, item.label]),
);

export const LEAD_STATUS_STYLES = {
  NEW: 'bg-sky-500/10 text-sky-700 border-sky-200',
  CONTACTED: 'bg-amber-500/10 text-amber-700 border-amber-200',
  INTERESTED: 'bg-violet-500/10 text-violet-700 border-violet-200',
  CONVERTED: 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
  LOST: 'bg-rose-500/10 text-rose-700 border-rose-200',
};

export const PHONE_REGEX = /^\d{10}$/;
