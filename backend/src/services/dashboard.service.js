import { prisma } from '../config/prisma.js';
import { LEAD_STATUS_VALUES } from '../constants/leads.js';
import { getISTDayBounds, getTodayDateKey } from '../utils/date.js';

const CLOSED_LEAD_STATUSES = ['CONVERTED', 'LOST'];

export const getDashboardSummary = async () => {
  const todayKey = getTodayDateKey();
  const { startOfDay, endOfDay } = getISTDayBounds(todayKey);

  const [totalLeads, todayFollowUpsCount, websiteRows, statusRows] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({
      where: {
        followUpDate: { gte: startOfDay, lte: endOfDay },
        status: { notIn: CLOSED_LEAD_STATUSES },
      },
    }),
    prisma.website.findMany({
      select: {
        id: true,
        name: true,
        isActive: true,
        _count: {
          select: { leads: true },
        },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.lead.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ]);

  const statusCountMap = new Map(statusRows.map((row) => [row.status, row._count._all]));

  const leadsByStatus = LEAD_STATUS_VALUES.map((status) => ({
    status,
    count: statusCountMap.get(status) ?? 0,
  }));

  const leadsByWebsite = websiteRows.map((site) => ({
    websiteId: site.id,
    name: site.name,
    isActive: site.isActive,
    count: site._count.leads,
  }));

  return {
    dateKey: todayKey,
    totalLeads,
    todayFollowUpsCount,
    leadsByWebsite,
    leadsByStatus,
  };
};
