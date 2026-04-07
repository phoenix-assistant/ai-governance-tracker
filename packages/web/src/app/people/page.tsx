'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Building2, ExternalLink, Twitter } from 'lucide-react';
import { getPeople, type Person } from '@/lib/api';
import { TAG_COLORS } from '@/lib/format';

function PersonCard({ person }: { person: Person }) {
  const initials = person.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2);

  return (
    <Link href={`/people/${person.slug}`}>
      <Card className="hover:bg-muted/50 transition-colors h-full">
        <CardContent className="pt-4">
          <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={person.photo_url || undefined} alt={person.name} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold truncate">{person.name}</h3>
                {person.is_notable && (
                  <Badge variant="secondary" className="shrink-0">Notable</Badge>
                )}
              </div>
              {person.current_title && (
                <p className="text-sm text-muted-foreground truncate">
                  {person.current_title}
                </p>
              )}
              {person.current_organization && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <Building2 className="h-3 w-3" />
                  <span className="truncate">{person.current_organization.name}</span>
                </div>
              )}
              {person.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {person.tags.slice(0, 3).map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className={`text-xs ${TAG_COLORS[tag] || ''}`}
                    >
                      {tag.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
          {person.twitter_handle && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-3">
              <Twitter className="h-3 w-3" />
              @{person.twitter_handle}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

export default function PeoplePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['people'],
    queryFn: () => getPeople(1, 50, false),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">People</h1>
        <p className="text-muted-foreground">
          Notable researchers and leaders in AI safety and governance
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="pt-4">
                <div className="flex gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-48" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data?.data?.length ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.data.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No people found
          </CardContent>
        </Card>
      )}
    </div>
  );
}
