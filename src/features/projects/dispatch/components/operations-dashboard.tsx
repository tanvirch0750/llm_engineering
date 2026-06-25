import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  BookingSummary,
  DispatchDashboardResponse,
  TicketSummary,
} from "@/features/projects/dispatch/server/types";

function EmptyTable({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-background/60 p-6 text-sm leading-7 text-muted-foreground">
      No {label} loaded yet.
    </div>
  );
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString();
}

export function OperationsDashboard({ refreshKey }: { refreshKey: number }) {
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/projects/home-services-dispatch", {
          method: "GET",
          cache: "no-store",
        });
        const payload = (await response.json()) as DispatchDashboardResponse & { error?: string };

        if (!response.ok) {
          throw new Error(payload.error ?? "Failed to load operations dashboard.");
        }

        if (!isMounted) {
          return;
        }

        setBookings(payload.bookings);
        setTickets(payload.tickets);
      } catch (caughtError) {
        if (!isMounted) {
          return;
        }

        setError(caughtError instanceof Error ? caughtError.message : "Unexpected dashboard error.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border border-border bg-card/85">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black">{bookings.length}</p>
            <p className="mt-2 text-sm text-muted-foreground">Latest scheduled and updated jobs.</p>
          </CardContent>
        </Card>
        <Card className="border border-border bg-card/85">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black">{tickets.length}</p>
            <p className="mt-2 text-sm text-muted-foreground">Recent support and emergency issues.</p>
          </CardContent>
        </Card>
        <Card className="border border-border bg-card/85">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Urgent tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black">{tickets.filter((ticket) => ticket.priority === "urgent").length}</p>
            <p className="mt-2 text-sm text-muted-foreground">Signals queue pressure fast.</p>
          </CardContent>
        </Card>
        <Card className="border border-border bg-card/85">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold">{isLoading ? "Refreshing" : "Live data loaded"}</p>
            <p className="mt-2 text-sm text-muted-foreground">Pulled from Supabase on tab load and after chat actions.</p>
          </CardContent>
        </Card>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="text-3xl">Recent bookings</CardTitle>
            <Badge variant="outline">Operations</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {bookings.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Technician</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Scheduled</TableHead>
                  <TableHead>Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-mono">#{booking.id}</TableCell>
                    <TableCell>{booking.customerName}</TableCell>
                    <TableCell>{booking.serviceName}</TableCell>
                    <TableCell>{booking.technicianName}</TableCell>
                    <TableCell className="capitalize">{booking.status}</TableCell>
                    <TableCell>{formatDateTime(booking.scheduledAt)}</TableCell>
                    <TableCell>${booking.estimatedPrice}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyTable label="bookings" />
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="text-3xl">Recent tickets</CardTitle>
            <Badge variant="outline">Support queue</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {tickets.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-mono">#{ticket.id}</TableCell>
                    <TableCell>{ticket.customerName}</TableCell>
                    <TableCell className="capitalize">{ticket.priority}</TableCell>
                    <TableCell className="capitalize">{ticket.status}</TableCell>
                    <TableCell className="max-w-[320px] whitespace-normal">{ticket.subject}</TableCell>
                    <TableCell>{formatDateTime(ticket.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyTable label="tickets" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
