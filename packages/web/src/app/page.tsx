'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Building2,
  Users,
  Calendar,
  AlertTriangle,
  Shield,
  TrendingDown,
  ArrowRight,
} from 'lucide-react';
import {
  getDashboardMetrics,
  getTimeline,
  getOrganizations,
  type DashboardMetrics,
  type TimelineEvent,
  type OrgSummaryCard,
} from '@/lib/api';
import {
  formatNumber,
  formatPercentage,
  formatRelativeDate,
  formatCurrency,
  EVENT_TYPE_COLORS,
  EVENT_TYPE_LABELS,
} from '@/lib/format';

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
}: {
  title: string;
  value: string;
  description?: string;
  icon: React.ElementType;
  trend?: 'up' | 'down' | 'neutral';
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

function TimelineItem({ event }: { event: TimelineEvent }) {
  return (
    <div className="flex gap-4 py-3">
      <div className="flex flex-col items-center">
        <div
          className={`w-2 h-2 rounded-full mt-2 ${
            event.significance >= 8
              ? 'bg-red-500'
              : event.significance >= 5
              ? 'bg-amber-500'
              : 'bg-slate-400'
          }`}
        />
        <div className="w-px flex-1 bg-border" />
      </div>
      <div className="flex-1 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <Badge
            variant="secondary"
            className={EVENT_TYPE_COLORS[event.type] || EVENT_TYPE_COLORS.other}
          >
            {EVENT_TYPE_LABELS[event.type] || event.type}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {formatRelativeDate(event.date)}
          </span>
        </div>
        <p className="text-sm font-medium">{event.title}</p>
        <div className="flex flex-wrap gap-1 mt-1">
          {event.orgs.map((org) => (
            <Link
              key={org.id}
              href={`/organizations/${org.slug}`}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              @{org.name}
            </Link>
          ))}
          {event.people.map((person) => (
            <Link
              key={person.id}
              href={`/people/${person.slug}`}
              className="text-xs text-primary hover:underline"
            >
              {person.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function OrgCard({ org }: { org: OrgSummaryCard }) {
  return (
    <Link href={`/organizations/${org.slug}`}>
      <Card className="hover:bg-muted/50 transition-colors">
        <CardContent className="pt-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold">{org.name}</h3>
              <p className="text-sm text-muted-foreground">
                {formatNumber(org.total_headcount)} employees
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium">
                {formatNumber(org.safety_headcount)} safety
              </div>
              {org.safety_percentage != null && (
                <div className="text-xs text-muted-foreground">
                  {formatPercentage(org.safety_percentage)}
                </div>
              )}
            </div>
          </div>
          {org.latest_valuation_usd && (
            <p className="text-xs text-muted-foreground mt-2">
              Valuation: {formatCurrency(org.latest_valuation_usd)}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

export default function DashboardPage() {
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: getDashboardMetrics,
  });

  const { data: timeline, isLoading: timelineLoading } = useQuery({
    queryKey: ['timeline'],
    queryFn: () => getTimeline(10, 5),
  });

  const { data: orgs, isLoading: orgsLoading } = useQuery({
    queryKey: ['organizations', 1],
    queryFn: () => getOrganizations(1, 6),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Governance Tracker</h1>
        <p className="text-muted-foreground">
          Real-time tracking of AI lab safety metrics and researcher movements
        </p>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metricsLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : metrics ? (
          <>
            <MetricCard
              title="Organizations"
              value={formatNumber(metrics.total_organizations)}
              description="Tracked AI labs"
              icon={Building2}
            />
            <MetricCard
              title="People"
              value={formatNumber(metrics.total_people)}
              description="Notable researchers"
              icon={Users}
            />
            <MetricCard
              title="Total Safety Staff"
              value={formatNumber(metrics.total_safety_headcount)}
              description={`${formatPercentage(metrics.avg_safety_percentage)} avg`}
              icon={Shield}
            />
            <MetricCard
              title="Notable Departures (90d)"
              value={formatNumber(metrics.notable_departures_last_90_days)}
              description="Significance ≥6"
              icon={TrendingDown}
            />
          </>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Events */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Events</CardTitle>
              <CardDescription>Latest significant movements</CardDescription>
            </div>
            <Link
              href="/timeline"
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent>
            {timelineLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="h-2 w-2 rounded-full mt-2" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : timeline?.length ? (
              <div>
                {timeline.map((event) => (
                  <TimelineItem key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No recent events</p>
            )}
          </CardContent>
        </Card>

        {/* Organizations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Organizations</CardTitle>
              <CardDescription>Tracked AI labs by safety headcount</CardDescription>
            </div>
            <Link
              href="/organizations"
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent>
            {orgsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : orgs?.data?.length ? (
              <div className="space-y-3">
                {orgs.data.map((org) => (
                  <OrgCard key={org.id} org={org} />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No organizations</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
