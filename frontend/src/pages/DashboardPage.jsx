import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarClock, Users } from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import { LEAD_STATUS_OPTIONS } from '@/constants/leads';
import { formatISTDate } from '@/utils/date';
import { useDashboardSummary } from '@/hooks/useDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const STATUS_LABELS = Object.fromEntries(
  LEAD_STATUS_OPTIONS.map((option) => [option.value, option.label]),
);

const STATUS_COLORS = {
  NEW: '#0284c7',
  CONTACTED: '#d97706',
  INTERESTED: '#7c3aed',
  CONVERTED: '#059669',
  LOST: '#e11d48',
};

export function DashboardPage() {
  const { data, isLoading, isError } = useDashboardSummary();

  const totalLeads = data?.totalLeads ?? 0;
  const todayFollowUpsCount = data?.todayFollowUpsCount ?? 0;
  const leadsByWebsite = data?.leadsByWebsite ?? [];
  const leadsByStatus = (data?.leadsByStatus ?? []).map((item) => ({
    ...item,
    label: STATUS_LABELS[item.status] || item.status,
    fill: STATUS_COLORS[item.status] || '#334155',
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Lead overview and today&rsquo;s follow-up snapshot
          {data?.dateKey ? ` (${formatISTDate(data.dateKey)} IST)` : ''}.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      ) : isError ? (
        <p className="text-sm text-destructive">Failed to load dashboard metrics.</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Link to={APP_ROUTES.LEADS} className="block transition-opacity hover:opacity-90">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription>Total Leads</CardDescription>
                  <Users className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-semibold tracking-tight">{totalLeads}</div>
                  <p className="mt-1 text-xs text-muted-foreground">Across all websites</p>
                </CardContent>
              </Card>
            </Link>

            <Link to={APP_ROUTES.FOLLOW_UPS} className="block transition-opacity hover:opacity-90">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription>Today&rsquo;s Follow-ups</CardDescription>
                  <CalendarClock className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-semibold tracking-tight">{todayFollowUpsCount}</div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Open leads scheduled for today (IST)
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Leads by Website</CardTitle>
                <CardDescription>Automatically includes newly added websites</CardDescription>
              </CardHeader>
              <CardContent>
                {leadsByWebsite.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    No websites added yet.
                  </p>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={leadsByWebsite}
                        margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="count" name="Leads" fill="#18181b" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Leads by Status</CardTitle>
                <CardDescription>Pipeline distribution across all stages</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={leadsByStatus}
                      margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Leads" radius={[4, 4, 0, 0]}>
                        {leadsByStatus.map((entry) => (
                          <Cell key={entry.status} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
