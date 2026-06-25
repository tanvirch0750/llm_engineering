import type OpenAI from "openai";

import {
  cancelBooking,
  checkAvailability,
  createBooking,
  createCustomer,
  createTicket,
  findCustomer,
  formatCurrency,
  getBooking,
  getServiceByQuery,
  logToolCall,
  rescheduleBooking,
  searchPolicies,
  searchServices,
} from "@/features/projects/dispatch/server/supabase";
import { NORTHLINE_CITY } from "@/features/projects/dispatch/server/prompts";
import type {
  DispatchArtifacts,
  DispatchToolName,
  DispatchTraceEvent,
  ToolExecutionResult,
} from "@/features/projects/dispatch/server/types";

type ToolContext = {
  conversationId: string;
};

type ToolDefinition = {
  name: DispatchToolName;
  description: string;
  parameters: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<ToolExecutionResult>;
};

function readString(value: unknown, fieldName: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${fieldName} must be a non-empty string.`);
  }

  return value.trim();
}

function readOptionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function readNumber(value: unknown, fieldName: string) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  throw new Error(`${fieldName} must be numeric.`);
}

const dispatchTools: Record<DispatchToolName, ToolDefinition> = {
  search_services: {
    name: "search_services",
    description: "Search Northline service catalog by customer problem or service name.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Customer issue or requested service, like AC repair or clogged drain.",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
    async execute(args) {
      const query = readString(args.query, "query");
      const services = await searchServices(query);

      return {
        summary: services.length
          ? `Found ${services.length} matching service option(s).`
          : `No services matched "${query}".`,
        payload: { query, services },
        artifacts: { services },
      };
    },
  },
  get_service_pricing: {
    name: "get_service_pricing",
    description: "Look up pricing details for one Northline service.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Service name or issue description to price.",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
    async execute(args) {
      const query = readString(args.query, "query");
      const service = await getServiceByQuery(query);

      return {
        summary: `${service.name} starts at ${formatCurrency(service.basePrice)}.`,
        payload: {
          service,
          pricing: `${service.name} starts at ${formatCurrency(service.basePrice)} for ${service.durationMinutes} minutes.`,
        },
        artifacts: { services: [service] },
      };
    },
  },
  find_customer: {
    name: "find_customer",
    description: "Find Northline customer by email, phone, or name.",
    parameters: {
      type: "object",
      properties: {
        email: { type: "string", description: "Customer email if available." },
        phone: { type: "string", description: "Customer phone if available." },
        name: { type: "string", description: "Customer full name if needed." },
      },
      additionalProperties: false,
    },
    async execute(args) {
      const customer = await findCustomer({
        email: readOptionalString(args.email),
        phone: readOptionalString(args.phone),
        name: readOptionalString(args.name),
      });

      return {
        summary: customer
          ? `Matched customer ${customer.fullName}.`
          : "No customer matched provided details.",
        payload: { customer },
        artifacts: customer ? { customer } : undefined,
      };
    },
  },
  create_customer: {
    name: "create_customer",
    description: "Create a new Northline customer record in Dhaka.",
    parameters: {
      type: "object",
      properties: {
        fullName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        addressLine: { type: "string" },
        city: { type: "string", description: `Use ${NORTHLINE_CITY} unless customer states otherwise.` },
        notes: { type: "string" },
      },
      required: ["fullName", "email", "phone", "addressLine", "city"],
      additionalProperties: false,
    },
    async execute(args) {
      const customer = await createCustomer({
        fullName: readString(args.fullName, "fullName"),
        email: readString(args.email, "email"),
        phone: readString(args.phone, "phone"),
        addressLine: readString(args.addressLine, "addressLine"),
        city: readString(args.city, "city"),
        notes: readOptionalString(args.notes),
      });

      return {
        summary: `Customer ${customer.fullName} is ready for dispatch workflows.`,
        payload: { customer },
        artifacts: { customer },
      };
    },
  },
  check_availability: {
    name: "check_availability",
    description: "Check open technician slots for a service on a requested date.",
    parameters: {
      type: "object",
      properties: {
        serviceId: { type: "number" },
        preferredDate: { type: "string", description: "Date in YYYY-MM-DD format." },
        preferredTimeWindow: {
          type: "string",
          description: "Optional time window like morning, afternoon, or evening.",
        },
      },
      required: ["serviceId", "preferredDate"],
      additionalProperties: false,
    },
    async execute(args) {
      const availability = await checkAvailability({
        serviceId: readNumber(args.serviceId, "serviceId"),
        preferredDate: readString(args.preferredDate, "preferredDate"),
        preferredTimeWindow: readOptionalString(args.preferredTimeWindow),
      });

      return {
        summary: availability.length
          ? `Found ${availability.length} open slot(s).`
          : "No open slots found for requested window.",
        payload: { availability },
        artifacts: { availability },
      };
    },
  },
  create_booking: {
    name: "create_booking",
    description: "Create Northline booking from customer, service, and slot ids.",
    parameters: {
      type: "object",
      properties: {
        customerId: { type: "number" },
        serviceId: { type: "number" },
        slotId: { type: "number" },
        issueSummary: { type: "string" },
      },
      required: ["customerId", "serviceId", "slotId", "issueSummary"],
      additionalProperties: false,
    },
    async execute(args) {
      const booking = await createBooking({
        customerId: readNumber(args.customerId, "customerId"),
        serviceId: readNumber(args.serviceId, "serviceId"),
        slotId: readNumber(args.slotId, "slotId"),
        issueSummary: readString(args.issueSummary, "issueSummary"),
      });

      return {
        summary: `Booking #${booking.id} created for ${booking.customerName}.`,
        payload: { booking },
        artifacts: { booking },
      };
    },
  },
  get_booking: {
    name: "get_booking",
    description: "Fetch latest booking by booking id or customer email.",
    parameters: {
      type: "object",
      properties: {
        bookingId: { type: "number" },
        customerEmail: { type: "string" },
      },
      additionalProperties: false,
    },
    async execute(args) {
      const booking = await getBooking({
        bookingId:
          args.bookingId === undefined ? undefined : readNumber(args.bookingId, "bookingId"),
        customerEmail: readOptionalString(args.customerEmail),
      });

      return {
        summary: `Loaded booking #${booking.id} with status ${booking.status}.`,
        payload: { booking },
        artifacts: { booking },
      };
    },
  },
  reschedule_booking: {
    name: "reschedule_booking",
    description: "Move an existing booking to a new slot or new date window.",
    parameters: {
      type: "object",
      properties: {
        bookingId: { type: "number" },
        newSlotId: { type: "number" },
        newDate: { type: "string", description: "YYYY-MM-DD format if slot id is not provided." },
        preferredTimeWindow: { type: "string" },
      },
      required: ["bookingId"],
      additionalProperties: false,
    },
    async execute(args) {
      const booking = await rescheduleBooking({
        bookingId: readNumber(args.bookingId, "bookingId"),
        newSlotId:
          args.newSlotId === undefined ? undefined : readNumber(args.newSlotId, "newSlotId"),
        newDate: readOptionalString(args.newDate),
        preferredTimeWindow: readOptionalString(args.preferredTimeWindow),
      });

      return {
        summary: `Booking #${booking.id} moved to ${booking.scheduledAt}.`,
        payload: { booking },
        artifacts: { booking },
      };
    },
  },
  cancel_booking: {
    name: "cancel_booking",
    description: "Cancel an existing Northline booking and release its slot.",
    parameters: {
      type: "object",
      properties: {
        bookingId: { type: "number" },
        reason: { type: "string" },
      },
      required: ["bookingId"],
      additionalProperties: false,
    },
    async execute(args) {
      const booking = await cancelBooking({
        bookingId: readNumber(args.bookingId, "bookingId"),
        reason: readOptionalString(args.reason),
      });

      return {
        summary: `Booking #${booking.id} cancelled.`,
        payload: { booking },
        artifacts: { booking },
      };
    },
  },
  create_ticket: {
    name: "create_ticket",
    description: "Create support or emergency service ticket for Northline operations.",
    parameters: {
      type: "object",
      properties: {
        customerId: { type: "number" },
        serviceId: { type: "number" },
        priority: { type: "string", description: "low, medium, high, or urgent." },
        subject: { type: "string" },
        description: { type: "string" },
      },
      required: ["customerId", "priority", "subject", "description"],
      additionalProperties: false,
    },
    async execute(args) {
      const ticket = await createTicket({
        customerId: readNumber(args.customerId, "customerId"),
        serviceId:
          args.serviceId === undefined ? undefined : readNumber(args.serviceId, "serviceId"),
        priority: readString(args.priority, "priority"),
        subject: readString(args.subject, "subject"),
        description: readString(args.description, "description"),
      });

      return {
        summary: `Ticket #${ticket.id} opened with ${ticket.priority} priority.`,
        payload: { ticket },
        artifacts: { ticket },
      };
    },
  },
  search_policies: {
    name: "search_policies",
    description: "Search Northline policy knowledge base.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Topic like cancellation, emergency fee, or warranty." },
      },
      required: ["query"],
      additionalProperties: false,
    },
    async execute(args) {
      const query = readString(args.query, "query");
      const policies = await searchPolicies(query);
      const policy = policies[0];

      return {
        summary: policy ? `Matched policy: ${policy.title}.` : `No policy matched "${query}".`,
        payload: { policies },
        artifacts: policy ? { policy } : undefined,
      };
    },
  },
};

export const dispatchToolDefinitions: OpenAI.Chat.Completions.ChatCompletionTool[] =
  Object.values(dispatchTools).map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }));

export async function executeDispatchToolCall(
  toolCall: OpenAI.Chat.Completions.ChatCompletionMessageToolCall,
  context: ToolContext
) {
  if (toolCall.type !== "function") {
    const resultJson = JSON.stringify({ error: `Unsupported non-function tool call ${toolCall.type}.` });
    const trace: DispatchTraceEvent = {
      id: toolCall.id,
      toolName: "search_services",
      status: "failed",
      summary: `Unsupported non-function tool call ${toolCall.type}.`,
      argumentsJson: "{}",
      resultJson,
    };

    return {
      toolMessage: {
        role: "tool" as const,
        tool_call_id: toolCall.id,
        content: resultJson,
      },
      trace,
      artifacts: {} satisfies Partial<DispatchArtifacts>,
    };
  }

  const toolName = toolCall.function.name as DispatchToolName;
  const tool = dispatchTools[toolName];

  if (!tool) {
    const resultJson = JSON.stringify({ error: `Unsupported tool ${toolCall.function.name}.` });
    const trace: DispatchTraceEvent = {
      id: toolCall.id,
      toolName: "search_services",
      status: "failed",
      summary: `Unsupported tool ${toolCall.function.name}.`,
      argumentsJson: toolCall.function.arguments,
      resultJson,
    };

    return {
      toolMessage: {
        role: "tool" as const,
        tool_call_id: toolCall.id,
        content: resultJson,
      },
      trace,
      artifacts: {} satisfies Partial<DispatchArtifacts>,
    };
  }

  try {
    const args = JSON.parse(toolCall.function.arguments) as Record<string, unknown>;
    const result = await tool.execute(args);
    const resultJson = JSON.stringify(result.payload);
    const trace: DispatchTraceEvent = {
      id: toolCall.id,
      toolName,
      status: "completed",
      summary: result.summary,
      argumentsJson: toolCall.function.arguments,
      resultJson,
    };

    await logToolCall({
      conversationId: context.conversationId,
      toolName,
      argumentsJson: toolCall.function.arguments,
      resultJson,
    });

    return {
      toolMessage: {
        role: "tool" as const,
        tool_call_id: toolCall.id,
        content: resultJson,
      },
      trace,
      artifacts: result.artifacts ?? {},
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tool execution failed.";
    const resultJson = JSON.stringify({ error: message });
    const trace: DispatchTraceEvent = {
      id: toolCall.id,
      toolName,
      status: "failed",
      summary: message,
      argumentsJson: toolCall.function.arguments,
      resultJson,
    };

    await logToolCall({
      conversationId: context.conversationId,
      toolName,
      argumentsJson: toolCall.function.arguments,
      resultJson,
    });

    return {
      toolMessage: {
        role: "tool" as const,
        tool_call_id: toolCall.id,
        content: resultJson,
      },
      trace,
      artifacts: {} satisfies Partial<DispatchArtifacts>,
    };
  }
}
