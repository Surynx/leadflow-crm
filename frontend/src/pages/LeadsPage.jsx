import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDebounce } from '@/hooks/useDebounce';
import { exportLeadsCsvRequest } from '@/services/lead.service';
import { ROLES } from '@/constants/roles';
import { APP_ROUTES } from '@/constants/routes';
import { formatISTDate } from '@/utils/date';
import {
  LEAD_SOURCE_LABELS,
  LEAD_SOURCE_OPTIONS,
  LEAD_STATUS_OPTIONS,
  LEAD_STATUS_STYLES,
} from '@/constants/leads';
import {
  useCreateLead,
  useDeleteLead,
  useLeads,
  useUpdateLead,
  useUpdateLeadStatus,
} from '@/hooks/useLeads';
import { LeadForm } from '@/components/LeadForm';
import { WebsiteSelect } from '@/components/WebsiteSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

const filterSelectClassName =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export function LeadsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput.trim(), 250);
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [websiteFilter, setWebsiteFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const filters = {
    search: debouncedSearch,
    status: statusFilter,
    source: sourceFilter,
    websiteId: websiteFilter,
  };

  const hasActiveFilters = Boolean(searchInput || statusFilter || sourceFilter || websiteFilter);

  const { data: leads = [], isLoading, isError } = useLeads(filters);
  const createLead = useCreateLead();
  const updateLead = useUpdateLead();
  const updateLeadStatus = useUpdateLeadStatus();
  const deleteLead = useDeleteLead();

  const openAddForm = () => {
    setEditingLead(null);
    setFeedback({ type: '', text: '' });
    setFormOpen(true);
  };

  const openEditForm = (lead) => {
    setEditingLead(lead);
    setFeedback({ type: '', text: '' });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingLead(null);
  };

  const clearFilters = () => {
    setSearchInput('');
    setStatusFilter('');
    setSourceFilter('');
    setWebsiteFilter('');
  };

  const handleSave = async (payload) => {
    setFeedback({ type: '', text: '' });
    try {
      if (editingLead) {
        await updateLead.mutateAsync({ id: editingLead.id, ...payload });
        setFeedback({ type: 'success', text: 'Lead updated.' });
      } else {
        await createLead.mutateAsync(payload);
        setFeedback({ type: 'success', text: 'Lead added.' });
      }
      closeForm();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not save lead.',
      });
    }
  };

  const handleStatusChange = async (lead, nextStatus) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateLeadStatus.mutateAsync({ id: lead.id, status: nextStatus });
      setFeedback({ type: 'success', text: `${lead.name} status updated.` });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not update lead status.',
      });
    }
  };

  const handleDelete = async (lead) => {
    setFeedback({ type: '', text: '' });
    try {
      await deleteLead.mutateAsync(lead.id);
      setDeletingId(null);
      setFeedback({ type: 'success', text: `${lead.name} deleted.` });
    } catch (error) {
      setDeletingId(null);
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not delete lead.',
      });
    }
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    setFeedback({ type: '', text: '' });
    try {
      await exportLeadsCsvRequest(filters);
    } catch {
      setFeedback({ type: 'error', text: 'Could not export leads CSV.' });
    } finally {
      setIsExporting(false);
    }
  };

  const isSaving = createLead.isPending || updateLead.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
          <p className="text-sm text-muted-foreground">
            Track enquiries from websites, phone calls, emails, and referrals.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCsv} disabled={isExporting}>
            <Download className="size-4" />
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>
          <Button onClick={openAddForm}>
            <Plus className="size-4" />
            Add Lead
          </Button>
        </div>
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
        <LeadForm
          initialLead={editingLead}
          isSubmitting={isSaving}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, phone, or email..."
                className="pl-9"
              />
            </div>

            <WebsiteSelect
              includeAllOption
              value={websiteFilter}
              onChange={(e) => setWebsiteFilter(e.target.value)}
              aria-label="Filter by website"
            />

            <select
              className={filterSelectClassName}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              {LEAD_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                className={filterSelectClassName}
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                aria-label="Filter by source"
              >
                <option value="">All sources</option>
                {LEAD_SOURCE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {hasActiveFilters && (
                <Button variant="outline" size="icon" onClick={clearFilters} title="Clear filters">
                  <X className="size-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <p className="p-6 text-sm text-muted-foreground">Loading leads...</p>
          ) : isError ? (
            <p className="p-6 text-sm text-destructive">Failed to load leads.</p>
          ) : leads.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              {hasActiveFilters
                ? 'No leads match your current search or filters.'
                : 'No leads yet. Click "Add Lead" to create your first lead.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Contact</th>
                    <th className="px-4 py-3 font-medium">Website</th>
                    <th className="px-4 py-3 font-medium">Source</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Follow-up</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {leads.map((lead) => {
                    const confirmingDelete = deletingId === lead.id;

                    return (
                      <tr key={lead.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3 font-medium">
                          <Link
                            to={APP_ROUTES.leadDetails(lead.id)}
                            className="underline-offset-4 hover:underline"
                          >
                            {lead.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <div>{lead.phone}</div>
                          {lead.email && (
                            <div className="text-xs text-muted-foreground">{lead.email}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{lead.website?.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {LEAD_SOURCE_LABELS[lead.source] || lead.source}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={lead.status}
                            disabled={updateLeadStatus.isPending}
                            onChange={(e) => handleStatusChange(lead, e.target.value)}
                            aria-label={`Status for ${lead.name}`}
                            className={`rounded-md border px-2 py-1 text-xs font-medium outline-none ${
                              LEAD_STATUS_STYLES[lead.status] || ''
                            }`}
                          >
                            {LEAD_STATUS_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatISTDate(lead.followUpDate)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            {confirmingDelete ? (
                              <>
                                <span className="text-xs text-muted-foreground">Delete?</span>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={deleteLead.isPending}
                                  onClick={() => handleDelete(lead)}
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
                                  size="icon"
                                  variant="ghost"
                                  asChild
                                  aria-label={`View ${lead.name}`}
                                >
                                  <Link to={APP_ROUTES.leadDetails(lead.id)}>
                                    <Eye className="size-4" />
                                  </Link>
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => openEditForm(lead)}
                                  aria-label={`Edit ${lead.name}`}
                                >
                                  <Pencil className="size-4" />
                                </Button>
                                {isAdmin && (
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => setDeletingId(lead.id)}
                                    aria-label={`Delete ${lead.name}`}
                                  >
                                    <Trash2 className="size-4 text-destructive" />
                                  </Button>
                                )}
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
