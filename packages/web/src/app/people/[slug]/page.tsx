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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Building2,
  Calendar,
  ExternalLink,
  Twitter,
  Linkedin,
  Globe,
  Briefcase,
  ArrowRight,
} from 'lucide-react';
import { getPerson, type Person } from '@/lib/api';
import { TAG_COLORS, formatDate } from '@/lib/format';

export default function PersonPage() {
  const params = useParams();
  const slug = params.slug as string;

  const { data: person, isLoading, error } = useQuery({
    queryKey: ['person', slug],
    queryFn: () => getPerson(slug),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex gap-4">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-64" />
          </div>
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !person) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Person not found
        </CardContent>
      </Card>
    );
  }

  const initials = person.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-6">
        <Avatar className="h-24 w-24">
          <AvatarImage src={person.photo_url || undefined} alt={person.name} />
          <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{person.name}</h1>
            {person.is_notable && <Badge>Notable</Badge>}
          </div>
          {person.current_title && (
            <p className="text-lg text-muted-foreground mt-1">
              {person.current_title}
            </p>
          )}
          {person.current_organization && (
            <Link
              href={`/organizations/${person.current_organization.slug}`}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground mt-1"
            >
              <Building2 className="h-4 w-4" />
              {person.current_organization.name}
              <ArrowRight className="h-3 w-3" />
            </Link>
          )}

          {/* Social links */}
          <div className="flex gap-4 mt-4">
            {person.twitter_handle && (
              <a
                href={`https://twitter.com/${person.twitter_handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <Twitter className="h-4 w-4" />
                @{person.twitter_handle}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {person.linkedin_url && (
              <a
                href={person.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <Linkedin className="h-4 w-4" />
                LinkedIn
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {person.website_url && (
              <a
                href={person.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <Globe className="h-4 w-4" />
                Website
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {/* Tags */}
          {person.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {person.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className={TAG_COLORS[tag] || ''}
                >
                  {tag.replace('_', ' ')}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bio */}
      {person.bio && (
        <Card>
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{person.bio}</p>
          </CardContent>
        </Card>
      )}

      {/* Employment History */}
      <Card>
        <CardHeader>
          <CardTitle>Employment History</CardTitle>
          <CardDescription>Career timeline at tracked organizations</CardDescription>
        </CardHeader>
        <CardContent>
          {person.employment_history?.length ? (
            <div className="space-y-4">
              {person.employment_history.map((emp, idx) => (
                <div key={emp.id}>
                  {idx > 0 && <Separator className="my-4" />}
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          emp.is_current ? 'bg-green-500' : 'bg-muted-foreground'
                        }`}
                      />
                      {idx < person.employment_history!.length - 1 && (
                        <div className="w-px h-full bg-border" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{emp.title}</h4>
                          {emp.department && (
                            <Badge variant="outline" className="mt-1">
                              {emp.department}
                            </Badge>
                          )}
                        </div>
                        {emp.is_current && (
                          <Badge variant="default">Current</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(emp.start_date)} —{' '}
                        {emp.end_date ? formatDate(emp.end_date) : 'Present'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              No employment history available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
