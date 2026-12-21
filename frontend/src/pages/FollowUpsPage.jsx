import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CalendarClock, Eye, X } from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_OPTIONS,
  LEAD_STATUS_STYLES,
} from '@/constants/leads';
import { formatISTDate, getOverdueDaysIST, getTodayISTKey } from '@/utils/date';
import {
  useFollowUps,
  useUpdateLeadFollowUp,
  useUpdateLeadStatus,
} from '@/hooks/useLeads';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function FollowUpTable({ leads, isOverdue, onStatusChange, onReschedule, isBusy }) {
  const [rescheduleValues, setRescheduleValues] = useState({});
  const todayKey = getTodayISTKey();

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead
          className={`border-b text-xs uppercase ${
            isOverdue ? 'bg-red-50 text-red-700' : 'bg-muted/40 text-muted-foreground'
          }`}
        >
          <tr>
            <th className="px-4 py-3 font-medium">Lead</th>
            <th className="px-4 py-3 font-medium">Website</th>
            <th className="px-4 py-3 font-medium">Source</th>
            <th className="px-4 py-3 font-medium">Follow-up (IST)</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Reschedule</th>
            <th className="px-4 py-3 text-right font-medium">View</th>
          </tr>
        </thead>
        <tbody className={isOverdue ? 'divide-y divide-red-200' : 'divide-y'}>
          {leads.map((lead) => {
            const overdueDays = isOverdue ? getOverdueDaysIST(lead.followUpDate) : 0;
            const pickedDate = rescheduleValues[lead.id] ?? '';

            return (
              <tr key={lead.id} className={isOverdue ? 'bg-red-50/40 hover:bg-red-50/70' : 'hover:bg-muted/20'}>
                <td className="px-4 py-3">
                  <Link
                    to={APP_ROUTES.leadDetails(lead.id)}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {lead.name}
                  </Link>
                  <div className="text-xs text-muted-foreground">{lead.phone}</div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{lead.website?.name}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {LEAD_SOURCE_LABELS[lead.source] || lead.source}
                </td>
                <td className="px-4 py-3">
                  <div className={isOverdue ? 'font-medium text-red-700' : 'font-medium'}>
                    {formatISTDate(lead.followUpDate)}
                  </div>
                  {isOverdue && (
                    <span className="inline-block rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-medium text-red-700">
                      {overdueDays} day{overdueDays === 1 ? '' : 's'} overdue
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={lead.status}
                    disabled={isBusy}
                    onChange={(e) => onStatusChange(lead, e.target.value)}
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
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Input
                      type="date"
                      min={todayKey}
                      value={pickedDate}
                      onChange={(e) =>
                        setRescheduleValues((prev) => ({ ...prev, [lead.id]: e.target.value }))
                      }
                      className="h-8 w-36 text-xs"
                      aria-label={`Reschedule follow-up for ${lead.name}`}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!pickedDate || isBusy}
                      onClick={() => {
                        onReschedule(lead, pickedDate, () =>
                          setRescheduleValues((prev) => ({ ...prev, [lead.id]: '' })),
                        );
                      }}
                    >
                      Save
                    </Button>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button size="icon" variant="ghost" asChild aria-label={`View ${lead.name}`}>
                    <Link to={APP_ROUTES.leadDetails(lead.id)}>
                      <Eye className="size-4" />
                    </Link>
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function FollowUpsPage() {
  const { data, isLoading, isError } = useFollowUps();
  const updateLeadStatus = useUpdateLeadStatus();
  const updateFollowUp = useUpdateLeadFollowUp();
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const overdue = data?.overdue ?? [];
  const today = data?.today ?? [];
  const dateKey = data?.dateKey ?? getTodayISTKey();
  const isBusy = updateLeadStatus.isPending || updateFollowUp.isPending;

  const handleStatusChange = async (lead, nextStatus) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateLeadStatus.mutateAsync({ id: lead.id, status: nextStatus });
      setFeedback({ type: 'success', text: `${lead.name} status updated.` });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not update status.',
      });
    }
  };

  const handleReschedule = async (lead, nextDate, onDone) => {
    setFeedback({ type: '', text: '' });
    try {
      await updateFollowUp.mutateAsync({ id: lead.id, followUpDate: nextDate });
      onDone();
      setFeedback({ type: 'success', text: `Follow-up updated for ${lead.name}.` });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Could not reschedule follow-up.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Follow-ups</h1>
        <p className="text-sm text-muted-foreground">
          Overdue and today&rsquo;s scheduled follow-ups ({formatISTDate(dateKey)} IST). Closed leads
          (Converted / Lost) are excluded.
        </p>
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className={overdue.length > 0 ? 'border-red-300 bg-red-50/40' : ''}>
          <CardHeader className="pb-2">
            <CardDescription className={overdue.length > 0 ? 'text-red-700' : ''}>
              Overdue Follow-ups
            </CardDescription>
            <CardTitle className={`text-3xl ${overdue.length > 0 ? 'text-red-700' : ''}`}>
              {overdue.length}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Today&rsquo;s Follow-ups</CardDescription>
            <CardTitle className="text-3xl">{today.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading follow-ups...</p>
      ) : isError ? (
        <p className="text-sm text-destructive">Failed to load follow-ups.</p>
      ) : (
        <div className="space-y-6">
          <Card className="border-red-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertCircle className="size-4" />
                Overdue ({overdue.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {overdue.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">No overdue follow-ups.</p>
              ) : (
                <FollowUpTable
                  leads={overdue}
                  isOverdue
                  onStatusChange={handleStatusChange}
                  onReschedule={handleReschedule}
                  isBusy={isBusy}
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="size-4" />
                Today ({today.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {today.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">
                  No follow-ups scheduled for today.
                </p>
              ) : (
                <FollowUpTable
                  leads={today}
                  isOverdue={false}
                  onStatusChange={handleStatusChange}
                  onReschedule={handleReschedule}
                  isBusy={isBusy}
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
