import { createClient } from "@supabase/supabase-js";

import type {
  AvailabilitySummary,
  BookingSummary,
  CustomerSummary,
  PolicySummary,
  ServiceSummary,
  TicketSummary,
} from "@/features/projects/dispatch/server/types";

type CustomerRow = {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  address_line: string;
  city: string;
  notes: string | null;
};

type ServiceRow = {
  id: number;
  name: string;
  category: string;
  description: string;
  base_price: number;
  duration_minutes: number;
  is_emergency_supported: boolean;
};

type TechnicianRow = {
  id: number;
  full_name: string;
  specialty: string;
  service_zone: string;
  status: string;
};

type SlotRow = {
  id: number;
  technician_id: number;
  service_date: string;
  start_at: string;
  end_at: string;
  status: string;
};

type BookingRow = {
  id: number;
  customer_id: number;
  service_id: number;
  technician_id: number;
  slot_id: number;
  issue_summary: string;
  status: string;
  scheduled_at: string;
  estimated_price: number;
};

type TicketRow = {
  id: number;
  customer_id: number;
  priority: string;
  status: string;
  subject: string;
  description: string;
  created_at: string;
};

type PolicyRow = {
  id: number;
  title: string;
  topic: string;
  body: string;
};

function requireEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing ${name} in root .env file.`);
  }

  return value;
}

export function getSupabaseAdminClient() {
  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

function mapCustomer(row: CustomerRow): CustomerSummary {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    addressLine: row.address_line,
    city: row.city,
    notes: row.notes,
  };
}

function mapService(row: ServiceRow): ServiceSummary {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    basePrice: row.base_price,
    durationMinutes: row.duration_minutes,
    emergencySupported: row.is_emergency_supported,
  };
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function searchServices(query: string) {
  const supabase = getSupabaseAdminClient();
  const term = query.trim();
  const { data, error } = await supabase
    .from("services")
    .select("id, name, category, description, base_price, duration_minutes, is_emergency_supported")
    .or(`name.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`)
    .order("base_price", { ascending: true })
    .limit(5);

  if (error) {
    throw new Error(`Service search failed: ${error.message}`);
  }

  return ((data ?? []) as ServiceRow[]).map(mapService);
}

export async function getServiceById(serviceId: number) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("services")
    .select("id, name, category, description, base_price, duration_minutes, is_emergency_supported")
    .eq("id", serviceId)
    .single();

  if (error) {
    throw new Error(`Service lookup failed: ${error.message}`);
  }

  return mapService(data as ServiceRow);
}

export async function getServiceByQuery(query: string) {
  const matches = await searchServices(query);

  if (!matches.length) {
    throw new Error(`No matching service found for "${query}".`);
  }

  return matches[0];
}

export async function findCustomer(input: {
  email?: string;
  phone?: string;
  name?: string;
}) {
  const supabase = getSupabaseAdminClient();

  if (input.email?.trim()) {
    const { data, error } = await supabase
      .from("customers")
      .select("id, full_name, email, phone, address_line, city, notes")
      .eq("email", input.email.trim().toLowerCase())
      .maybeSingle();

    if (error) {
      throw new Error(`Customer email lookup failed: ${error.message}`);
    }

    return data ? mapCustomer(data as CustomerRow) : null;
  }

  if (input.phone?.trim()) {
    const { data, error } = await supabase
      .from("customers")
      .select("id, full_name, email, phone, address_line, city, notes")
      .eq("phone", input.phone.trim())
      .maybeSingle();

    if (error) {
      throw new Error(`Customer phone lookup failed: ${error.message}`);
    }

    return data ? mapCustomer(data as CustomerRow) : null;
  }

  if (input.name?.trim()) {
    const { data, error } = await supabase
      .from("customers")
      .select("id, full_name, email, phone, address_line, city, notes")
      .ilike("full_name", `%${input.name.trim()}%`)
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Customer name lookup failed: ${error.message}`);
    }

    return data ? mapCustomer(data as CustomerRow) : null;
  }

  throw new Error("Customer lookup needs email, phone, or name.");
}

export async function createCustomer(input: {
  fullName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  notes?: string;
}) {
  const existing = await findCustomer({ email: input.email });

  if (existing) {
    return existing;
  }

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("customers")
    .insert({
      full_name: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      address_line: input.addressLine.trim(),
      city: input.city.trim(),
      notes: input.notes?.trim() || null,
    })
    .select("id, full_name, email, phone, address_line, city, notes")
    .single();

  if (error) {
    throw new Error(`Customer creation failed: ${error.message}`);
  }

  return mapCustomer(data as CustomerRow);
}

async function loadTechniciansByIds(technicianIds: number[]) {
  if (!technicianIds.length) {
    return new Map<number, TechnicianRow>();
  }

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("technicians")
    .select("id, full_name, specialty, service_zone, status")
    .in("id", technicianIds);

  if (error) {
    throw new Error(`Technician lookup failed: ${error.message}`);
  }

  return new Map<number, TechnicianRow>(
    ((data ?? []) as TechnicianRow[]).map((technician) => [technician.id, technician])
  );
}

export async function checkAvailability(input: {
  serviceId: number;
  preferredDate: string;
  preferredTimeWindow?: string;
}) {
  const service = await getServiceById(input.serviceId);
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("availability_slots")
    .select("id, technician_id, service_date, start_at, end_at, status")
    .eq("service_date", input.preferredDate)
    .eq("status", "open")
    .order("start_at", { ascending: true })
    .limit(12);

  if (error) {
    throw new Error(`Availability lookup failed: ${error.message}`);
  }

  const slots = (data ?? []) as SlotRow[];
  const technicians = await loadTechniciansByIds(slots.map((slot) => slot.technician_id));
  const timeWindow = input.preferredTimeWindow?.trim().toLowerCase();

  return slots
    .map((slot) => {
      const technician = technicians.get(slot.technician_id);

      if (!technician) {
        return null;
      }

      if (technician.specialty.toLowerCase() !== service.category.toLowerCase()) {
        return null;
      }

      if (technician.status !== "active") {
        return null;
      }

      const hour = new Date(slot.start_at).getHours();

      if (timeWindow === "morning" && hour >= 12) {
        return null;
      }

      if (timeWindow === "afternoon" && (hour < 12 || hour >= 17)) {
        return null;
      }

      if (timeWindow === "evening" && hour < 17) {
        return null;
      }

      const summary: AvailabilitySummary = {
        slotId: slot.id,
        technicianId: technician.id,
        technicianName: technician.full_name,
        serviceDate: slot.service_date,
        startAt: slot.start_at,
        endAt: slot.end_at,
        serviceZone: technician.service_zone,
      };

      return summary;
    })
    .filter((slot): slot is AvailabilitySummary => Boolean(slot));
}

async function loadBookingById(bookingId: number) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, customer_id, service_id, technician_id, slot_id, issue_summary, status, scheduled_at, estimated_price"
    )
    .eq("id", bookingId)
    .maybeSingle();

  if (error) {
    throw new Error(`Booking lookup failed: ${error.message}`);
  }

  return (data as BookingRow | null) ?? null;
}

async function loadCustomerById(customerId: number) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("customers")
    .select("id, full_name, email, phone, address_line, city, notes")
    .eq("id", customerId)
    .single();

  if (error) {
    throw new Error(`Customer by id lookup failed: ${error.message}`);
  }

  return mapCustomer(data as CustomerRow);
}

async function loadServiceById(serviceId: number) {
  return getServiceById(serviceId);
}

async function loadTechnicianById(technicianId: number) {
  const technicians = await loadTechniciansByIds([technicianId]);
  const technician = technicians.get(technicianId);

  if (!technician) {
    throw new Error(`Technician ${technicianId} not found.`);
  }

  return technician;
}

async function mapBooking(row: BookingRow): Promise<BookingSummary> {
  const [customer, service, technician] = await Promise.all([
    loadCustomerById(row.customer_id),
    loadServiceById(row.service_id),
    loadTechnicianById(row.technician_id),
  ]);

  return {
    id: row.id,
    customerName: customer.fullName,
    serviceName: service.name,
    technicianName: technician.full_name,
    status: row.status,
    scheduledAt: row.scheduled_at,
    estimatedPrice: row.estimated_price,
    issueSummary: row.issue_summary,
  };
}

export async function createBooking(input: {
  customerId: number;
  serviceId: number;
  slotId: number;
  issueSummary: string;
}) {
  const [service, customer] = await Promise.all([
    getServiceById(input.serviceId),
    loadCustomerById(input.customerId),
  ]);
  const supabase = getSupabaseAdminClient();

  const { data: slotData, error: slotError } = await supabase
    .from("availability_slots")
    .update({ status: "booked" })
    .eq("id", input.slotId)
    .eq("status", "open")
    .select("id, technician_id, service_date, start_at, end_at, status")
    .maybeSingle();

  if (slotError) {
    throw new Error(`Slot reservation failed: ${slotError.message}`);
  }

  if (!slotData) {
    throw new Error("Selected slot is no longer available.");
  }

  const slot = slotData as SlotRow;

  const { data, error } = await supabase
    .from("bookings")
    .insert({
      customer_id: customer.id,
      service_id: service.id,
      technician_id: slot.technician_id,
      slot_id: slot.id,
      issue_summary: input.issueSummary.trim(),
      status: "scheduled",
      scheduled_at: slot.start_at,
      estimated_price: service.basePrice,
    })
    .select(
      "id, customer_id, service_id, technician_id, slot_id, issue_summary, status, scheduled_at, estimated_price"
    )
    .single();

  if (error) {
    throw new Error(`Booking creation failed: ${error.message}`);
  }

  return mapBooking(data as BookingRow);
}

export async function getBooking(input: { bookingId?: number; customerEmail?: string }) {
  if (input.bookingId) {
    const booking = await loadBookingById(input.bookingId);

    if (!booking) {
      throw new Error(`Booking ${input.bookingId} was not found.`);
    }

    return mapBooking(booking);
  }

  if (!input.customerEmail?.trim()) {
    throw new Error("Booking lookup needs bookingId or customerEmail.");
  }

  const customer = await findCustomer({ email: input.customerEmail });

  if (!customer) {
    throw new Error(`No customer found for ${input.customerEmail}.`);
  }

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, customer_id, service_id, technician_id, slot_id, issue_summary, status, scheduled_at, estimated_price"
    )
    .eq("customer_id", customer.id)
    .order("scheduled_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Customer booking lookup failed: ${error.message}`);
  }

  if (!data) {
    throw new Error(`No bookings found for ${customer.email}.`);
  }

  return mapBooking(data as BookingRow);
}

export async function rescheduleBooking(input: {
  bookingId: number;
  newSlotId?: number;
  newDate?: string;
  preferredTimeWindow?: string;
}) {
  const booking = await loadBookingById(input.bookingId);

  if (!booking) {
    throw new Error(`Booking ${input.bookingId} was not found.`);
  }

  let slotId = input.newSlotId;

  if (!slotId) {
    if (!input.newDate) {
      throw new Error("Reschedule needs newSlotId or newDate.");
    }

    const choices = await checkAvailability({
      serviceId: booking.service_id,
      preferredDate: input.newDate,
      preferredTimeWindow: input.preferredTimeWindow,
    });

    if (!choices.length) {
      throw new Error("No matching slots available for requested reschedule window.");
    }

    slotId = choices[0].slotId;
  }

  const supabase = getSupabaseAdminClient();
  const { data: newSlotData, error: newSlotError } = await supabase
    .from("availability_slots")
    .update({ status: "booked" })
    .eq("id", slotId)
    .eq("status", "open")
    .select("id, technician_id, service_date, start_at, end_at, status")
    .maybeSingle();

  if (newSlotError) {
    throw new Error(`New slot reservation failed: ${newSlotError.message}`);
  }

  if (!newSlotData) {
    throw new Error("Requested reschedule slot is not available.");
  }

  const newSlot = newSlotData as SlotRow;

  const { error: oldSlotError } = await supabase
    .from("availability_slots")
    .update({ status: "open" })
    .eq("id", booking.slot_id);

  if (oldSlotError) {
    throw new Error(`Old slot release failed: ${oldSlotError.message}`);
  }

  const { data, error } = await supabase
    .from("bookings")
    .update({
      slot_id: newSlot.id,
      technician_id: newSlot.technician_id,
      scheduled_at: newSlot.start_at,
      status: "rescheduled",
    })
    .eq("id", booking.id)
    .select(
      "id, customer_id, service_id, technician_id, slot_id, issue_summary, status, scheduled_at, estimated_price"
    )
    .single();

  if (error) {
    throw new Error(`Booking reschedule failed: ${error.message}`);
  }

  return mapBooking(data as BookingRow);
}

export async function cancelBooking(input: { bookingId: number; reason?: string }) {
  const booking = await loadBookingById(input.bookingId);

  if (!booking) {
    throw new Error(`Booking ${input.bookingId} was not found.`);
  }

  const supabase = getSupabaseAdminClient();
  const { error: slotError } = await supabase
    .from("availability_slots")
    .update({ status: "open" })
    .eq("id", booking.slot_id);

  if (slotError) {
    throw new Error(`Slot release failed: ${slotError.message}`);
  }

  const nextIssueSummary = input.reason?.trim()
    ? `${booking.issue_summary} | Cancel reason: ${input.reason.trim()}`
    : booking.issue_summary;

  const { data, error } = await supabase
    .from("bookings")
    .update({
      status: "cancelled",
      issue_summary: nextIssueSummary,
    })
    .eq("id", booking.id)
    .select(
      "id, customer_id, service_id, technician_id, slot_id, issue_summary, status, scheduled_at, estimated_price"
    )
    .single();

  if (error) {
    throw new Error(`Booking cancellation failed: ${error.message}`);
  }

  return mapBooking(data as BookingRow);
}

export async function createTicket(input: {
  customerId: number;
  serviceId?: number;
  priority: string;
  subject: string;
  description: string;
}) {
  const customer = await loadCustomerById(input.customerId);
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("tickets")
    .insert({
      customer_id: customer.id,
      service_id: input.serviceId ?? null,
      priority: input.priority.trim().toLowerCase(),
      status: "open",
      subject: input.subject.trim(),
      description: input.description.trim(),
    })
    .select("id, customer_id, priority, status, subject, description, created_at")
    .single();

  if (error) {
    throw new Error(`Ticket creation failed: ${error.message}`);
  }

  const row = data as TicketRow;

  const summary: TicketSummary = {
    id: row.id,
    customerName: customer.fullName,
    priority: row.priority,
    status: row.status,
    subject: row.subject,
    description: row.description,
    createdAt: row.created_at,
  };

  return summary;
}

export async function listRecentBookings(limit = 12) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, customer_id, service_id, technician_id, slot_id, issue_summary, status, scheduled_at, estimated_price"
    )
    .order("scheduled_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Recent bookings lookup failed: ${error.message}`);
  }

  return Promise.all(((data ?? []) as BookingRow[]).map(mapBooking));
}

export async function listRecentTickets(limit = 12) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("tickets")
    .select("id, customer_id, priority, status, subject, description, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Recent tickets lookup failed: ${error.message}`);
  }

  const rows = (data ?? []) as TicketRow[];
  const customers = await Promise.all(rows.map((row) => loadCustomerById(row.customer_id)));

  return rows.map((row, index): TicketSummary => ({
    id: row.id,
    customerName: customers[index]?.fullName ?? `Customer ${row.customer_id}`,
    priority: row.priority,
    status: row.status,
    subject: row.subject,
    description: row.description,
    createdAt: row.created_at,
  }));
}

export async function searchPolicies(query: string) {
  const supabase = getSupabaseAdminClient();
  const term = query.trim();
  const { data, error } = await supabase
    .from("policies")
    .select("id, title, topic, body")
    .or(`title.ilike.%${term}%,topic.ilike.%${term}%,body.ilike.%${term}%`)
    .limit(3);

  if (error) {
    throw new Error(`Policy lookup failed: ${error.message}`);
  }

  return ((data ?? []) as PolicyRow[]).map(
    (row): PolicySummary => ({
      id: row.id,
      title: row.title,
      topic: row.topic,
      body: row.body,
    })
  );
}

export async function logToolCall(input: {
  conversationId: string;
  toolName: string;
  argumentsJson: string;
  resultJson: string;
}) {
  try {
    const supabase = getSupabaseAdminClient();
    await supabase.from("tool_logs").insert({
      conversation_id: input.conversationId,
      tool_name: input.toolName,
      arguments_json: input.argumentsJson,
      result_json: input.resultJson,
    });
  } catch {
    // Tool log table is helpful but non-critical for runtime success.
  }
}
