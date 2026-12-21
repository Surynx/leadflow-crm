import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Pencil, Plus, X } from 'lucide-react';
import { useCreateStaffUser, useStaffUsers, useUpdateStaffUser } from '@/hooks/useUsers';
import { formatISTDate } from '@/utils/date';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const createStaffSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm the password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const editStaffSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .refine((val) => val === '' || val.length >= 6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function UsersPage() {
  const { data: users = [], isLoading, isError } = useStaffUsers();
  const createUser = useCreateStaffUser();
  const updateUser = useUpdateStaffUser();

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const isEditing = Boolean(editingUser);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isEditing ? editStaffSchema : createStaffSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const openAddForm = () => {
    setEditingUser(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    reset({ name: '', email: '', password: '', confirmPassword: '' });
    setFeedback({ type: '', text: '' });
    setFormOpen(true);
  };

  const openEditForm = (staff) => {
    setEditingUser(staff);
    setShowPassword(false);
    setShowConfirmPassword(false);
    reset({ name: staff.name, email: staff.email, password: '', confirmPassword: '' });
    setFeedback({ type: '', text: '' });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingUser(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    reset({ name: '', email: '', password: '', confirmPassword: '' });
  };

  const onSubmit = async (values) => {
    setFeedback({ type: '', text: '' });
    try {
      if (editingUser) {
        const payload = {
          id: editingUser.id,
          name: values.name,
          email: values.email,
        };
        if (values.password) payload.password = values.password;

        await updateUser.mutateAsync(payload);
        setFeedback({ type: 'success', text: 'Staff account updated.' });
      } else {
        await createUser.mutateAsync({
          name: values.name,
          email: values.email,
          password: values.password,
        });
        setFeedback({ type: 'success', text: 'Staff account created.' });
      }
      closeForm();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not save staff account.',
      });
    }
  };

  const handleToggleStatus = async (staff) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateUser.mutateAsync({ id: staff.id, isActive: !staff.isActive });
      setFeedback({
        type: 'success',
        text: `${staff.name} marked as ${staff.isActive ? 'inactive' : 'active'}.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not update staff status.',
      });
    }
  };

  const isSaving = createUser.isPending || updateUser.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">User Management</h1>
          <p className="text-sm text-muted-foreground">
            Add and manage staff accounts that can access LeadFlow CRM.
          </p>
        </div>
        <Button onClick={openAddForm}>
          <Plus className="size-4" />
          Add Staff
        </Button>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center justify-between rounded-md px-3 py-2 text-sm ${
            feedback.type === 'error'
              ? 'bg-destructive/10 text-destructive'
              : 'bg-emerald-500/10 text-emerald-700'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback({ type: '', text: '' })}
            aria-label="Dismiss message"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {formOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{isEditing ? 'Edit Staff Account' : 'Add Staff Account'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="grid gap-4 sm:grid-cols-2"
              noValidate
            >
              <div className="space-y-2">
                <Label htmlFor="staff-name">Name *</Label>
                <Input
                  id="staff-name"
                  placeholder="Full name"
                  aria-invalid={Boolean(errors.name)}
                  {...register('name')}
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="staff-email">Email *</Label>
                <Input
                  id="staff-email"
                  type="email"
                  placeholder="staff@company.com"
                  aria-invalid={Boolean(errors.email)}
                  {...register('email')}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="staff-password">
                  {isEditing ? 'New Password (optional)' : 'Password *'}
                </Label>
                <div className="relative">
                  <Input
                    id="staff-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={isEditing ? 'Leave blank to keep current' : 'Min 6 characters'}
                    className="pr-10"
                    aria-invalid={Boolean(errors.password)}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="staff-confirm-password">
                  {isEditing ? 'Confirm New Password' : 'Confirm Password *'}
                </Label>
                <div className="relative">
                  <Input
                    id="staff-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={isEditing ? 'Repeat new password' : 'Re-enter password'}
                    className="pr-10"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    {...register('confirmPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
                )}
              </div>

              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Staff Account'}
                </Button>
                <Button type="button" variant="outline" onClick={closeForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <p className="p-6 text-sm text-muted-foreground">Loading staff accounts...</p>
          ) : isError ? (
            <p className="p-6 text-sm text-destructive">Failed to load staff accounts.</p>
          ) : users.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              No staff accounts yet. Click &ldquo;Add Staff&rdquo; to create one.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Created (IST)</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((staff) => (
                    <tr key={staff.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3 font-medium">{staff.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{staff.email}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                          {staff.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
                            staff.isActive
                              ? 'bg-emerald-500/10 text-emerald-700'
                              : 'bg-secondary text-muted-foreground'
                          }`}
                        >
                          {staff.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatISTDate(staff.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleStatus(staff)}
                            disabled={updateUser.isPending}
                          >
                            {staff.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEditForm(staff)}
                            aria-label={`Edit ${staff.name}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
