'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Bell, Mail, Webhook, Check, Plus } from 'lucide-react';

export default function AlertsPage() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Alerts</h1>
        <p className="text-muted-foreground">
          Get notified about important AI governance events
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Subscribe Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Subscribe to Alerts
            </CardTitle>
            <CardDescription>
              Receive notifications for significant events
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Minimum Significance</label>
              <select className="w-full px-3 py-2 border rounded-md bg-background text-foreground">
                <option value="3">Minor (3+)</option>
                <option value="5" selected>Significant (5+)</option>
                <option value="7">Major (7+)</option>
                <option value="9">Critical (9+)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Event Types</label>
              <div className="flex flex-wrap gap-2">
                {['departure', 'hire', 'team_change', 'incident', 'policy_change', 'funding'].map(
                  (type) => (
                    <Badge
                      key={type}
                      variant="outline"
                      className="cursor-pointer hover:bg-muted"
                    >
                      {type.replace('_', ' ')}
                    </Badge>
                  )
                )}
              </div>
            </div>

            <Separator />

            <Button className="w-full" onClick={() => setSubscribed(true)}>
              {subscribed ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Subscribed
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Subscribe
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Notification Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Notification Methods</CardTitle>
            <CardDescription>How we'll notify you</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 p-4 border rounded-lg">
              <Mail className="h-8 w-8 text-muted-foreground" />
              <div>
                <h4 className="font-medium">Email Digest</h4>
                <p className="text-sm text-muted-foreground">
                  Daily or weekly summary of events matching your criteria
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 border rounded-lg">
              <Webhook className="h-8 w-8 text-muted-foreground" />
              <div>
                <h4 className="font-medium">Webhook</h4>
                <p className="text-sm text-muted-foreground">
                  Real-time POST requests to your endpoint
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 border rounded-lg opacity-50">
              <Bell className="h-8 w-8 text-muted-foreground" />
              <div>
                <h4 className="font-medium">RSS Feed</h4>
                <p className="text-sm text-muted-foreground">
                  Coming soon — subscribe via RSS reader
                </p>
                <Badge variant="secondary" className="mt-1">Coming Soon</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Types */}
      <Card>
        <CardHeader>
          <CardTitle>What We Track</CardTitle>
          <CardDescription>Types of events that trigger alerts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <h4 className="font-medium text-red-600">Critical</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Safety team dissolutions</li>
                <li>• Notable researcher departures</li>
                <li>• Whistleblower incidents</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-amber-600">Major</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Leadership changes</li>
                <li>• Policy/RSP updates</li>
                <li>• Large funding rounds</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-slate-600">Moderate</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Notable hires</li>
                <li>• Team restructures</li>
                <li>• Product announcements</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
