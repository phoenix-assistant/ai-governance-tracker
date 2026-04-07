'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, ExternalLink, Building2, User } from 'lucide-react';
import { getTimeline, type TimelineEvent } from '@/lib/api';
import {
  formatDate,
  formatRelativeDate,
  EVENT_TYPE_COLORS,
  EVENT_TYPE_LABELS,
} from '@/lib/format';

function TimelineCard({ event }: { event: TimelineEvent }) {
  return (
    <Card
      className={`border-l-4 ${
        event.significance >= 8
          ? 'border-l-red-500'
          : event.significance >= 5
          ? 'border-l-amber-500'
          : 'border-l-slate-300'
      }`}
    >
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <Badge
                variant="secondary"
                className={EVENT_TYPE_COLORS[event.type] || EVENT_TYPE_COLORS.other}
              >
                {EVENT_TYPE_LABELS[event.type] || event.type}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(event.date)}
              </span>
              {event.significance >= 7 && (
                <Badge variant="destructive" className="text-xs">
                  High Significance
                </Badge>
              )}
            </div>
            <h3 className="font-semibold">{event.title}</h3>
            <div className="flex flex-wrap gap-2 mt-2">
              {event.orgs.map((org) => (
                <Link
                  key={org.id}
                  href={`/organizations/${org.slug}`}
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  <Building2 className="h-3 w-3" />
                  {org.name}
                </Link>
              ))}
              {event.people.map((person) => (
                <Link
                  key={person.id}
                  href={`/people/${person.slug}`}
                  className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  <User className="h-3 w-3" />
                  {person.name}
                </Link>
              ))}
            </div>
            {event.categories.length > 0 && (
              <div className="flex gap-1 mt-2">
                {event.categories.map((cat) => (
                  <Badge key={cat} variant="outline" className="text-xs">
                    {cat}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <div className="text-right text-sm text-muted-foreground">
            {formatRelativeDate(event.date)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function TimelinePage() {
  const { data: events, isLoading } = useQuery({
    queryKey: ['timeline', 'all'],
    queryFn: () => getTimeline(100, 1),
  });

  // Group events by month
  const groupedEvents = events?.reduce((acc, event) => {
    const month = event.date.slice(0, 7); // YYYY-MM
    if (!acc[month]) acc[month] = [];
    acc[month].push(event);
    return acc;
  }, {} as Record<string, TimelineEvent[]>);

  const sortedMonths = groupedEvents
    ? Object.keys(groupedEvents).sort((a, b) => b.localeCompare(a))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Timeline</h1>
        <p className="text-muted-foreground">
          Chronological view of AI governance events
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : sortedMonths.length > 0 ? (
        <div className="space-y-8">
          {sortedMonths.map((month) => {
            const monthDate = new Date(month + '-01');
            const monthLabel = monthDate.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
            });
            return (
              <div key={month}>
                <h2 className="text-lg font-semibold text-muted-foreground mb-4">
                  {monthLabel}
                </h2>
                <div className="space-y-4">
                  {groupedEvents![month].map((event) => (
                    <TimelineCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No events found
          </CardContent>
        </Card>
      )}
    </div>
  );
}
