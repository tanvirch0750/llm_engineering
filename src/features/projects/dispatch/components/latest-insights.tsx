import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DispatchArtifacts } from "@/features/projects/dispatch/server/types";

function EmptyState({ label }: { label: string }) {
  return <p className="text-sm leading-6 text-muted-foreground">No {label} returned yet.</p>;
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-black uppercase tracking-[0.16em] text-foreground/60">{label}</p>
      <p className="text-sm leading-6 text-foreground/90">{value}</p>
    </div>
  );
}

export function LatestInsights({ artifacts }: { artifacts: DispatchArtifacts }) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-2xl">Latest customer</CardTitle>
            <Badge variant="outline">Context</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {artifacts.customer ? (
            <>
              <Meta label="Name" value={artifacts.customer.fullName} />
              <Meta label="Email" value={artifacts.customer.email} />
              <Meta label="Phone" value={artifacts.customer.phone} />
              <Meta label="Address" value={`${artifacts.customer.addressLine}, ${artifacts.customer.city}`} />
            </>
          ) : (
            <EmptyState label="customer match" />
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-2xl">Latest booking</CardTitle>
            <Badge className="bg-[#2DD4BF] text-foreground">Mutation</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {artifacts.booking ? (
            <>
              <Meta label="Booking ID" value={`#${artifacts.booking.id}`} />
              <Meta label="Service" value={artifacts.booking.serviceName} />
              <Meta label="Technician" value={artifacts.booking.technicianName} />
              <Meta label="Scheduled" value={new Date(artifacts.booking.scheduledAt).toLocaleString()} />
              <Meta label="Status" value={artifacts.booking.status} />
            </>
          ) : (
            <EmptyState label="booking action" />
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-2xl">Latest ticket</CardTitle>
            <Badge className="bg-[#FDE047] text-foreground">Support</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {artifacts.ticket ? (
            <>
              <Meta label="Ticket ID" value={`#${artifacts.ticket.id}`} />
              <Meta label="Subject" value={artifacts.ticket.subject} />
              <Meta label="Priority" value={artifacts.ticket.priority} />
              <Meta label="Status" value={artifacts.ticket.status} />
            </>
          ) : (
            <EmptyState label="ticket creation" />
          )}
        </CardContent>
      </Card>

      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-2xl">Reference signals</CardTitle>
            <Badge variant="outline">Lookup</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-[11px] font-black uppercase tracking-[0.16em] text-foreground/60">Services</p>
            {artifacts.services?.length ? (
              <ul className="space-y-2 text-sm leading-6 text-foreground/90">
                {artifacts.services.slice(0, 3).map((service) => (
                  <li key={service.id}>{service.name} · ${service.basePrice} · {service.durationMinutes} min</li>
                ))}
              </ul>
            ) : (
              <EmptyState label="service match" />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-black uppercase tracking-[0.16em] text-foreground/60">Availability</p>
            {artifacts.availability?.length ? (
              <ul className="space-y-2 text-sm leading-6 text-foreground/90">
                {artifacts.availability.slice(0, 3).map((slot) => (
                  <li key={slot.slotId}>{slot.technicianName} · {new Date(slot.startAt).toLocaleString()}</li>
                ))}
              </ul>
            ) : (
              <EmptyState label="slot result" />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-black uppercase tracking-[0.16em] text-foreground/60">Policy</p>
            {artifacts.policy ? (
              <>
                <p className="text-sm font-semibold text-foreground/90">{artifacts.policy.title}</p>
                <p className="text-sm leading-6 text-foreground/85">{artifacts.policy.body}</p>
              </>
            ) : (
              <EmptyState label="policy lookup" />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
