export type DispatchChatRole = "user" | "assistant";

export type DispatchHistoryMessage = {
  role: DispatchChatRole;
  content: string;
};

export type DispatchRequest = {
  conversationId?: string;
  history: DispatchHistoryMessage[];
  message: string;
  enableVoice?: boolean;
};

export type DispatchTraceStatus = "completed" | "failed";

export type DispatchTraceEvent = {
  id: string;
  toolName: DispatchToolName;
  status: DispatchTraceStatus;
  summary: string;
  argumentsJson: string;
  resultJson: string;
};

export type CustomerSummary = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  notes: string | null;
};

export type ServiceSummary = {
  id: number;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  durationMinutes: number;
  emergencySupported: boolean;
};

export type AvailabilitySummary = {
  slotId: number;
  technicianId: number;
  technicianName: string;
  serviceDate: string;
  startAt: string;
  endAt: string;
  serviceZone: string;
};

export type BookingSummary = {
  id: number;
  customerName: string;
  serviceName: string;
  technicianName: string;
  status: string;
  scheduledAt: string;
  estimatedPrice: number;
  issueSummary: string;
};

export type TicketSummary = {
  id: number;
  customerName: string;
  priority: string;
  status: string;
  subject: string;
  description: string;
  createdAt: string;
};

export type PolicySummary = {
  id: number;
  title: string;
  topic: string;
  body: string;
};

export type DispatchArtifacts = {
  customer?: CustomerSummary;
  services?: ServiceSummary[];
  availability?: AvailabilitySummary[];
  booking?: BookingSummary;
  ticket?: TicketSummary;
  policy?: PolicySummary;
};

export type DispatchResponse = {
  conversationId: string;
  reply: string;
  traces: DispatchTraceEvent[];
  artifacts: DispatchArtifacts;
  audioBase64?: string;
  audioMimeType?: string;
};

export type DispatchDashboardResponse = {
  bookings: BookingSummary[];
  tickets: TicketSummary[];
};

export type DispatchToolName =
  | "search_services"
  | "get_service_pricing"
  | "find_customer"
  | "create_customer"
  | "check_availability"
  | "create_booking"
  | "get_booking"
  | "reschedule_booking"
  | "cancel_booking"
  | "create_ticket"
  | "search_policies";

export type ToolExecutionResult = {
  summary: string;
  payload: Record<string, unknown>;
  artifacts?: Partial<DispatchArtifacts>;
};
