 import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  MessageSquarePlus,
  Pencil,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ROLES } from '@/constants/roles';
import { APP_ROUTES } from '@/constants/routes';
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_OPTIONS,
  LEAD_STATUS_STYLES,
} from '@/constants/leads';
import {
  formatISTDate,
  formatISTDateTime,
  getOverdueDaysIST,
  getTodayISTKey,
  isValidCalendarDate,
  toISTDateKey,
} from '@/utils/date';
import {
  useAddLeadNote,
  useDeleteLead,
  useGenerateLeadSummary,
  useLeadDetails,
  useUpdateLead,
  useUpdateLeadFollowUp,
  useUpdateLeadStatus,
} from '@/hooks/useLeads';
import { LeadForm } from '@/components/LeadForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function LeadDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;

  const { data: lead, isLoading, isError } = useLeadDetails(id);
  const updateLead = useUpdateLead();
  const updateLeadStatus = useUpdateLeadStatus();
  const updateFollowUp = useUpdateLeadFollowUp();
  const addNote = useAddLeadNote();
  const generateSummary = useGenerateLeadSummary();
  const deleteLead = useDeleteLead();

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [followUpInput, setFollowUpInput] = useState('');
  const [followUpError, setFollowUpError] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteError, setNoteError] = useState('');
  const [aiSummary, setAiSummary] = useState(null);
  const [aiError, setAiError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const todayKey = getTodayISTKey();

  useEffect(() => {
    if (lead) {
      setFollowUpInput(toISTDateKey(lead.followUpDate));
    }
  }, [lead]);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading lead details...</p>;
  }

  if (isError || !lead) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-destructive">Lead not found or failed to load.</p>
        <Button variant="outline" asChild>
          <Link to={APP_ROUTES.LEADS}>
            <ArrowLeft className="size-4" />
            Back to Leads
          </Link>
        </Button>
      </div>
    );
  }

  const existingDateKey = toISTDateKey(lead.followUpDate);
  const isClosed = lead.status === 'CONVERTED' || lead.status === 'LOST';
  const isOverdue = !isClosed && Boolean(existingDateKey) && existingDateKey < todayKey;
  const overdueDays = isOverdue ? getOverdueDaysIST(lead.followUpDate) : 0;

  const handleEditSave = async (payload) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateLead.mutateAsync({ id: lead.id, ...payload });
      setEditing(false);
      setFeedback({ type: 'success', text: 'Lead updated.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not update lead.',
      });
    }
  };

  const handleStatusChange = async (nextStatus) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateLeadStatus.mutateAsync({ id: lead.id, status: nextStatus });
      setFeedback({ type: 'success', text: 'Lead status updated.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not update status.',
      });
    }
  };

  const handleScheduleFollowUp = async (e) => {
    e.preventDefault();
    setFollowUpError('');
    setFeedback({ type: '', text: '' });

    if (followUpInput) {
      if (!isValidCalendarDate(followUpInput)) {
        setFollowUpError('Please enter a valid follow-up date');
        return;
      }
      if (followUpInput !== existingDateKey && followUpInput < todayKey) {
        setFollowUpError('Follow-up date cannot be in the past');
        return;
      }
    }

    try {
      await updateFollowUp.mutateAsync({
        id: lead.id,
        followUpDate: followUpInput || null,
      });
      setFeedback({
        type: 'success',
        text: followUpInput ? 'Follow-up date updated.' : 'Follow-up date cleared.',
      });
    } catch (error) {
      setFollowUpError(error.response?.data?.message || 'Could not update follow-up date.');
    }
  };

  const handleClearFollowUp = async () => {
    setFollowUpError('');
    setFeedback({ type: '', text: '' });
    try {
      await updateFollowUp.mutateAsync({ id: lead.id, followUpDate: null });
      setFollowUpInput('');
      setFeedback({ type: 'success', text: 'Follow-up date cleared.' });
    } catch (error) {
      setFollowUpError(error.response?.data?.message || 'Could not clear follow-up date.');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    setNoteError('');
    setFeedback({ type: '', text: '' });

    const trimmed = noteContent.trim();
    if (!trimmed) {
      setNoteError('Please enter a note before saving.');
      return;
    }

    try {
      await addNote.mutateAsync({ id: lead.id, content: trimmed });
      setNoteContent('');
      setFeedback({ type: 'success', text: 'Note added.' });
    } catch (error) {
      setNoteError(error.response?.data?.message || 'Could not save note.');
    }
  };

  const handleGenerateSummary = async () => {
    setAiError('');
    try {
      const result = await generateSummary.mutateAsync(lead.id);
      setAiSummary(result);
    } catch (error) {
      setAiError(
        error.response?.data?.message || 'AI summary is currently unavailable. Please try again.',
      );
    }
  };

  const handleDelete = async () => {
    setFeedback({ type: '', text: '' });
    try {
      await deleteLead.mutateAsync(lead.id);
      navigate(APP_ROUTES.LEADS, { replace: true });
    } catch (error) {
      setConfirmDelete(false);
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not delete lead.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" asChild aria-label="Back to leads">
            <Link to={APP_ROUTES.LEADS}>
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{lead.name}</h1>
            <p className="text-sm text-muted-foreground">
              {lead.phone}
              {lead.email ? ` • ${lead.email}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={lead.status}
            disabled={updateLeadStatus.isPending}
            onChange={(e) => handleStatusChange(e.target.value)}
            aria-label="Update lead status"
            className={`h-9 rounded-md border px-3 text-sm font-medium outline-none ${
              LEAD_STATUS_STYLES[lead.status] || ''
            }`}
          >
            {LEAD_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <Button variant="outline" onClick={() => setEditing((prev) => !prev)}>
            <Pencil className="size-4" />
            {editing ? 'Close Edit' : 'Edit Lead'}
          </Button>

          {isAdmin &&
            (confirmDelete ? (
              <>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleteLead.isPending}
                  onClick={handleDelete}
                >
                  Confirm Delete
                </Button>
                <Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="size-4 text-destructive" />
                Delete
              </Button>
            ))}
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

      {editing && (
        <LeadForm
          initialLead={lead}
          isSubmitting={updateLead.isPending}
          onSubmit={handleEditSave}
          onCancel={() => setEditing(false)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Lead Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-muted-foreground">Website</p>
              <p className="font-medium">{lead.website?.name || '—'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Source</p>
              <p className="font-medium">{LEAD_SOURCE_LABELS[lead.source] || lead.source}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Phone</p>
              <p className="font-medium">{lead.phone}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium">{lead.email || '—'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Created (IST)</p>
              <p className="font-medium">{formatISTDateTime(lead.createdAt)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Last Updated (IST)</p>
              <p className="font-medium">{formatISTDateTime(lead.updatedAt)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className={isOverdue ? 'border-red-300 bg-red-50/40' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className={`size-4 ${isOverdue ? 'text-red-600' : ''}`} />
              Next Follow-up
            </CardTitle>
            <CardDescription>
              {lead.followUpDate ? (
                <span className={isOverdue ? 'font-medium text-red-600' : ''}>
                  Scheduled for {formatISTDate(lead.followUpDate)} (IST)
                  {isOverdue ? ` — ${overdueDays} day${overdueDays === 1 ? '' : 's'} overdue` : ''}
                </span>
              ) : (
                'No follow-up date scheduled'
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleScheduleFollowUp} className="space-y-3" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="next-follow-up">Follow-up Date (IST)</Label>
                <Input
                  id="next-follow-up"
                  type="date"
                  min={!existingDateKey || existingDateKey >= todayKey ? todayKey : undefined}
                  value={followUpInput}
                  onChange={(e) => {
                    setFollowUpInput(e.target.value);
                    setFollowUpError('');
                  }}
                />
                {followUpError && <p className="text-xs text-destructive">{followUpError}</p>}
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={updateFollowUp.isPending}>
                  {updateFollowUp.isPending ? 'Saving...' : 'Save Date'}
                </Button>
                {lead.followUpDate && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={updateFollowUp.isPending}
                    onClick={handleClearFollowUp}
                  >
                    Clear
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4" />
              AI Summary
            </CardTitle>
            <CardDescription>
              Summarizes recent notes and suggests the next action without sending customer contact
              details.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={handleGenerateSummary}
            disabled={generateSummary.isPending || !lead.notes?.length}
          >
            <Sparkles className="size-4" />
            {generateSummary.isPending ? 'Generating...' : 'Generate Summary'}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {!lead.notes?.length && (
            <p className="text-muted-foreground">Add at least one note to generate a summary.</p>
          )}
          {aiError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-destructive">{aiError}</p>
          )}
          {aiSummary && (
            <div className="grid gap-4 rounded-md border bg-muted/20 p-4 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Summary</p>
                <p className="whitespace-pre-wrap text-foreground">{aiSummary.summary}</p>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">
                  Suggested Next Action
                </p>
                <p className="whitespace-pre-wrap text-foreground">{aiSummary.nextAction}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historical Notes</CardTitle>
          <CardDescription>
            Every call, message, or response is saved permanently with author and IST timestamp.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleAddNote} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="note-content">Add Note</Label>
              <textarea
                id="note-content"
                rows={3}
                value={noteContent}
                onChange={(e) => {
                  setNoteContent(e.target.value);
                  setNoteError('');
                }}
                placeholder="Write conversation summary, customer response, or next steps..."
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              />
              {noteError && <p className="text-xs text-destructive">{noteError}</p>}
            </div>
            <Button type="submit" disabled={addNote.isPending}>
              <MessageSquarePlus className="size-4" />
              {addNote.isPending ? 'Adding...' : 'Add Note'}
            </Button>
          </form>

          <div className="space-y-3 border-t pt-4">
            {lead.notes?.length === 0 ? (
              <p className="text-sm text-muted-foreground">No notes recorded yet.</p>
            ) : (
              lead.notes.map((note) => (
                <div key={note.id} className="rounded-md border bg-muted/20 p-4 text-sm">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {note.author ? `${note.author.name} (${note.author.role})` : 'Deleted user'}
                    </span>
                    <span>{formatISTDateTime(note.createdAt)}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-foreground">{note.content}</p>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
