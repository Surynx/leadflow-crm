import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  LEAD_SOURCE_OPTIONS,
  LEAD_STATUS_OPTIONS,
  PHONE_REGEX,
} from '@/constants/leads';
import { WebsiteSelect } from '@/components/WebsiteSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const getTodayInputValue = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const isValidCalendarDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

const createLeadFormSchema = (existingFollowUpDate) =>
  z.object({
    name: z.string().trim().min(1, 'Name is required'),
    phone: z.string().trim().regex(PHONE_REGEX, 'Phone number must be exactly 10 digits'),
    email: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || z.string().email().safeParse(value).success,
        'Enter a valid email address',
      ),
    websiteId: z.string().min(1, 'Website is required'),
    source: z.string().min(1, 'Source is required'),
    status: z.string().min(1, 'Status is required'),
    followUpDate: z
      .string()
      .refine(
        (value) => value === '' || isValidCalendarDate(value),
        'Please enter a valid follow-up date',
      )
      .refine(
        (value) =>
          value === '' || value === existingFollowUpDate || value >= getTodayInputValue(),
        'Follow-up date cannot be in the past',
      ),
  });

const toDateInputValue = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

const selectClassName =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export function LeadForm({ initialLead, isSubmitting, onSubmit, onCancel }) {
  const isEditing = Boolean(initialLead);
  const existingFollowUpDate = toDateInputValue(initialLead?.followUpDate);
  const today = getTodayInputValue();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createLeadFormSchema(existingFollowUpDate)),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      websiteId: '',
      source: 'WEBSITE_FORM',
      status: 'NEW',
      followUpDate: '',
    },
  });

  useEffect(() => {
    if (initialLead) {
      reset({
        name: initialLead.name,
        phone: initialLead.phone,
        email: initialLead.email || '',
        websiteId: String(initialLead.websiteId),
        source: initialLead.source,
        status: initialLead.status,
        followUpDate: toDateInputValue(initialLead.followUpDate),
      });
    } else {
      reset({
        name: '',
        phone: '',
        email: '',
        websiteId: '',
        source: 'WEBSITE_FORM',
        status: 'NEW',
        followUpDate: '',
      });
    }
  }, [initialLead, reset]);

  const handleFormSubmit = (values) =>
    onSubmit({
      name: values.name,
      phone: values.phone,
      email: values.email || null,
      websiteId: Number(values.websiteId),
      source: values.source,
      status: values.status,
      followUpDate: values.followUpDate || null,
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Lead' : 'Add Lead'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="lead-name">Name *</Label>
            <Input
              id="lead-name"
              placeholder="Full name"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-phone">Phone (10 digits) *</Label>
            <Input
              id="lead-phone"
              inputMode="numeric"
              maxLength={10}
              placeholder="9876543210"
              aria-invalid={Boolean(errors.phone)}
              {...register('phone')}
            />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-email">Email (optional)</Label>
            <Input
              id="lead-email"
              type="email"
              placeholder="name@example.com"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-website">Website *</Label>
            <WebsiteSelect
              id="lead-website"
              activeOnly={!isEditing}
              aria-invalid={Boolean(errors.websiteId)}
              {...register('websiteId')}
            />
            {errors.websiteId && (
              <p className="text-xs text-destructive">{errors.websiteId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-source">Source</Label>
            <select id="lead-source" className={selectClassName} {...register('source')}>
              {LEAD_SOURCE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-status">Status</Label>
            <select id="lead-status" className={selectClassName} {...register('status')}>
              {LEAD_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-followup">Follow-up Date (optional)</Label>
            <Input
              id="lead-followup"
              type="date"
              min={!isEditing || existingFollowUpDate >= today ? today : undefined}
              aria-invalid={Boolean(errors.followUpDate)}
              {...register('followUpDate')}
            />
            {errors.followUpDate && (
              <p className="text-xs text-destructive">{errors.followUpDate.message}</p>
            )}
          </div>

          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Lead'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
