import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  useCreateWebsite,
  useDeleteWebsite,
  useUpdateWebsite,
  useWebsites,
} from '@/hooks/useWebsites';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const websiteFormSchema = z.object({
  name: z.string().trim().min(1, 'Website name is required'),
  url: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^https?:\/\/.+/.test(val),
      'URL must start with http:// or https://',
    ),
});

export function WebsitesPage() {
  const { data: websites = [], isLoading, isError } = useWebsites();
  const createWebsite = useCreateWebsite();
  const updateWebsite = useUpdateWebsite();
  const deleteWebsite = useDeleteWebsite();

  const [formOpen, setFormOpen] = useState(false);
  const [editingWebsite, setEditingWebsite] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(websiteFormSchema),
    defaultValues: { name: '', url: '' },
  });

  const openAddForm = () => {
    setEditingWebsite(null);
    reset({ name: '', url: '' });
    setFeedback({ type: '', text: '' });
    setFormOpen(true);
  };

  const openEditForm = (site) => {
    setEditingWebsite(site);
    reset({ name: site.name, url: site.url || '' });
    setFeedback({ type: '', text: '' });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingWebsite(null);
    reset({ name: '', url: '' });
  };

  const onSubmit = async (values) => {
    setFeedback({ type: '', text: '' });
    try {
      if (editingWebsite) {
        await updateWebsite.mutateAsync({ id: editingWebsite.id, ...values });
        setFeedback({ type: 'success', text: 'Website updated.' });
      } else {
        await createWebsite.mutateAsync(values);
        setFeedback({ type: 'success', text: 'Website added.' });
      }
      closeForm();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not save website.',
      });
    }
  };

  const handleToggleStatus = async (site) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateWebsite.mutateAsync({ id: site.id, isActive: !site.isActive });
      setFeedback({
        type: 'success',
        text: `${site.name} marked as ${site.isActive ? 'inactive' : 'active'}.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not update website status.',
      });
    }
  };

  const handleDelete = async (site) => {
    setFeedback({ type: '', text: '' });
    try {
      await deleteWebsite.mutateAsync(site.id);
      setDeletingId(null);
      setFeedback({ type: 'success', text: `${site.name} deleted.` });
    } catch (error) {
      setDeletingId(null);
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not delete website.',
      });
    }
  };

  const isSaving = createWebsite.isPending || updateWebsite.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Websites</h1>
          <p className="text-sm text-muted-foreground">
            Manage websites available across forms, filters, dashboards, and exports.
          </p>
        </div>
        <Button onClick={openAddForm}>
          <Plus className="size-4" />
          Add Website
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
            <CardTitle>{editingWebsite ? 'Edit Website' : 'Add Website'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
              <div className="space-y-2">
                <Label htmlFor="website-name">Name *</Label>
                <Input
                  id="website-name"
                  placeholder="e.g. Edstellar"
                  aria-invalid={Boolean(errors.name)}
                  {...register('name')}
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="website-url">URL (optional)</Label>
                <Input
                  id="website-url"
                  placeholder="https://example.com"
                  aria-invalid={Boolean(errors.url)}
                  {...register('url')}
                />
                {errors.url && <p className="text-xs text-destructive">{errors.url.message}</p>}
              </div>

              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : editingWebsite ? 'Save Changes' : 'Create Website'}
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
            <p className="p-6 text-sm text-muted-foreground">Loading websites...</p>
          ) : isError ? (
            <p className="p-6 text-sm text-destructive">Failed to load websites.</p>
          ) : websites.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              No websites added yet. Click &ldquo;Add Website&rdquo; to create one.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">URL</th>
                    <th className="px-4 py-3 font-medium">Leads</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {websites.map((site) => {
                    const hasLeads = site.leadCount > 0;
                    const confirmingDelete = deletingId === site.id;

                    return (
                      <tr key={site.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3 font-medium">{site.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {site.url ? (
                            <a
                              href={site.url}
                              target="_blank"
                              rel="noreferrer"
                              className="underline-offset-4 hover:underline"
                            >
                              {site.url}
                            </a>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-4 py-3">{site.leadCount}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
                              site.isActive
                                ? 'bg-emerald-500/10 text-emerald-700'
                                : 'bg-secondary text-muted-foreground'
                            }`}
                          >
                            {site.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            {confirmingDelete ? (
                              <>
                                <span className="text-xs text-muted-foreground">Delete?</span>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={deleteWebsite.isPending}
                                  onClick={() => handleDelete(site)}
                                >
                                  Confirm
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setDeletingId(null)}
                                >
                                  Cancel
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleToggleStatus(site)}
                                  disabled={updateWebsite.isPending}
                                >
                                  {site.isActive ? 'Deactivate' : 'Activate'}
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => openEditForm(site)}
                                  aria-label={`Edit ${site.name}`}
                                >
                                  <Pencil className="size-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  disabled={hasLeads}
                                  title={
                                    hasLeads
                                      ? 'Cannot delete a website with existing leads. Deactivate it instead.'
                                      : `Delete ${site.name}`
                                  }
                                  onClick={() => setDeletingId(site.id)}
                                  aria-label={`Delete ${site.name}`}
                                >
                                  <Trash2 className="size-4 text-destructive" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
