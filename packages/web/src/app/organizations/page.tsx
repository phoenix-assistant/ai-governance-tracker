'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, Users, Shield, TrendingUp, ExternalLink } from 'lucide-react';
import { getOrganizations, type OrgSummaryCard } from '@/lib/api';
import { formatNumber, formatPercentage, formatCurrency } from '@/lib/format';

function OrgCard({ org }: { org: OrgSummaryCard }) {
  return (
    <Link href={`/organizations/${org.slug}`}>
      <Card className="hover:bg-muted/50 transition-colors h-full">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {org.logo_url ? (
                <img
                  src={org.logo_url}
                  alt={org.name}
                  className="h-10 w-10 rounded object-contain"
                />
              ) : (
                <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                </div>
              )}
              <div>
                <CardTitle className="text-lg">{org.name}</CardTitle>
                {org.latest_valuation_usd && (
                  <CardDescription>
                    {formatCurrency(org.latest_valuation_usd)} valuation
                  </CardDescription>
                )}
              </div>
            </div>
            {org.recent_events_count > 0 && (
              <Badge variant="secondary">{org.recent_events_count} recent events</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">
                {formatNumber(org.total_headcount)}
              </div>
              <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Users className="h-3 w-3" /> Total
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {formatNumber(org.safety_headcount)}
              </div>
              <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Shield className="h-3 w-3" /> Safety
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {org.safety_percentage != null
                  ? formatPercentage(org.safety_percentage)
                  : '—'}
              </div>
              <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <TrendingUp className="h-3 w-3" /> %
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function OrganizationsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => getOrganizations(1, 50),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Organizations</h1>
        <p className="text-muted-foreground">
          AI labs tracked for safety metrics and governance
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-10 w-10 rounded" />
                <Skeleton className="h-5 w-32 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data?.data?.length ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.data.map((org) => (
            <OrgCard key={org.id} org={org} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No organizations found
          </CardContent>
        </Card>
      )}
    </div>
  );
}
