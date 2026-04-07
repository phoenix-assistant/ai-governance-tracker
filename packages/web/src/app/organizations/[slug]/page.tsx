'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Building2,
  Users,
  Shield,
  DollarSign,
  Calendar,
  ExternalLink,
  MapPin,
  Globe,
  Cpu,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { getOrganization, type Organization } from '@/lib/api';
import {
  formatNumber,
  formatPercentage,
  formatCurrency,
  formatDate,
} from '@/lib/format';

function StatCard({
  title,
  value,
  icon: Icon,
  subtitle,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  subtitle?: string;
}) {
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
          <Icon className="h-4 w-4" />
          {title}
        </div>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && (
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        )}
      </CardContent>
    </Card>
  );
}

export default function OrganizationPage() {
  const params = useParams();
  const slug = params.slug as string;

  const { data: org, isLoading, error } = useQuery({
    queryKey: ['organization', slug],
    queryFn: () => getOrganization(slug),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !org) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Organization not found
        </CardContent>
      </Card>
    );
  }

  const safetyPct =
    org.total_headcount && org.safety_headcount
      ? (org.safety_headcount / org.total_headcount) * 100
      : null;

  // Prepare headcount chart data
  const headcountData = org.headcount_history?.map((h) => ({
    date: h.date,
    Total: h.total,
    Safety: h.safety,
    Capabilities: h.capabilities,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        {org.logo_url ? (
          <img
            src={org.logo_url}
            alt={org.name}
            className="h-16 w-16 rounded-lg object-contain"
          />
        ) : (
          <div className="h-16 w-16 rounded-lg bg-muted flex items-center justify-center">
            <Building2 className="h-8 w-8 text-muted-foreground" />
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">{org.name}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-muted-foreground text-sm">
            {org.hq_location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {org.hq_location}
              </span>
            )}
            {org.founded && (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Founded {org.founded}
              </span>
            )}
            {org.website && (
              <a
                href={org.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 hover:text-foreground"
              >
                <Globe className="h-4 w-4" />
                Website
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {org.description && (
        <p className="text-muted-foreground">{org.description}</p>
      )}

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Headcount"
          value={formatNumber(org.total_headcount)}
          icon={Users}
        />
        <StatCard
          title="Safety Team"
          value={formatNumber(org.safety_headcount)}
          icon={Shield}
          subtitle={safetyPct ? `${formatPercentage(safetyPct)} of total` : undefined}
        />
        <StatCard
          title="Valuation"
          value={formatCurrency(org.latest_valuation_usd)}
          icon={DollarSign}
          subtitle={org.funding_stage?.replace('_', ' ')}
        />
        <StatCard
          title="Total Funding"
          value={formatCurrency(org.total_funding_usd)}
          icon={DollarSign}
        />
      </div>

      {/* Tabs for detailed info */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="headcount">Headcount History</TabsTrigger>
          <TabsTrigger value="funding">Funding</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Headcount Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Headcount Breakdown</CardTitle>
                <CardDescription>Current team composition</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-medium">
                      {formatNumber(org.total_headcount)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Shield className="h-4 w-4 text-green-600" />
                      Safety/Alignment
                    </span>
                    <span className="font-medium text-green-600">
                      {formatNumber(org.safety_headcount)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-purple-600" />
                      Capabilities
                    </span>
                    <span className="font-medium text-purple-600">
                      {formatNumber(org.capabilities_headcount)}
                    </span>
                  </div>
                  {safetyPct != null && (
                    <>
                      <Separator />
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Safety Ratio</span>
                        <Badge variant={safetyPct >= 10 ? 'default' : 'secondary'}>
                          {formatPercentage(safetyPct)}
                        </Badge>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Compute */}
            <Card>
              <CardHeader>
                <CardTitle>Compute</CardTitle>
                <CardDescription>Estimated compute resources</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Estimated FLOPs</span>
                    <span className="font-mono">
                      {org.estimated_compute_flops || '—'}
                    </span>
                  </div>
                  {org.compute_source && (
                    <div className="text-sm text-muted-foreground">
                      Source: {org.compute_source}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="headcount">
          <Card>
            <CardHeader>
              <CardTitle>Headcount Over Time</CardTitle>
              <CardDescription>Historical team size trends</CardDescription>
            </CardHeader>
            <CardContent>
              {headcountData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={headcountData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="Total"
                      stroke="#8884d8"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="Safety"
                      stroke="#22c55e"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="Capabilities"
                      stroke="#a855f7"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  No historical data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funding">
          <Card>
            <CardHeader>
              <CardTitle>Funding History</CardTitle>
              <CardDescription>Investment rounds</CardDescription>
            </CardHeader>
            <CardContent>
              {org.funding_rounds?.length ? (
                <div className="space-y-4">
                  {org.funding_rounds.map((round) => (
                    <div
                      key={round.id}
                      className="flex items-center justify-between py-2 border-b last:border-0"
                    >
                      <div>
                        <div className="font-medium">
                          {round.round_type.replace('_', ' ')}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(round.date)}
                        </div>
                        {round.lead_investors?.length > 0 && (
                          <div className="text-xs text-muted-foreground mt-1">
                            Lead: {round.lead_investors.join(', ')}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {formatCurrency(round.amount_usd)}
                        </div>
                        {round.valuation_usd && (
                          <div className="text-sm text-muted-foreground">
                            @ {formatCurrency(round.valuation_usd)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  No funding data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
