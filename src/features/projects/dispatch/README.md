# Northline Home Services Dispatch Assistant

This project is a live AI dispatch copilot for a single-city home services business.

It is built with:

- Next.js 16
- React 19
- TypeScript
- OpenAI tool calling
- Supabase
- OpenAI speech generation for final voice reply

This is not only a chatbot. It is a full workflow demo where an LLM chooses tools, the server executes those tools safely, Supabase stores business data, and the UI shows both the conversation and the operational results.

## What This Project Demonstrates

- multi-step LLM tool calling
- server-side orchestration loop
- real database reads and writes
- booking creation, rescheduling, and cancellation
- ticket creation for support and urgent issues
- policy lookup from database
- visible tool trace for trust and debugging
- voice response generation
- modular project architecture inside multi-project portfolio

## Main Goal

If you need to explain this in an interview, shortest version is:

> This is an AI dispatch assistant for a home services company. The frontend sends chat requests to a Next.js route handler. The server calls OpenAI with tool definitions. When the model requests a tool, the server executes a narrow validated function against Supabase, returns the structured result back into the model loop, and repeats until the assistant produces a final response. The UI then shows the reply, tool trace, latest artifacts, operations tables, and optional voice playback.

## High-Level Architecture

```text
User
  -> Dispatch UI tabs
  -> POST /api/projects/home-services-dispatch
  -> runDispatchAssistant()
  -> OpenAI chat completion with tools
  -> execute tool handlers on server
  -> Supabase queries and writes
  -> final assistant reply
  -> optional TTS audio
  -> UI updates chat + trace + latest insights

Operations tab
  -> GET /api/projects/home-services-dispatch
  -> listRecentBookings() + listRecentTickets()
  -> Supabase
  -> tables in UI
```

## How This Project Fits Into Portfolio

Project is registered in:

- `src/features/projects/project-registry.ts`

That file connects the dispatch demo to the shared portfolio shell. It tells app which overview component, demo component, and build-story content belong to `home-services-dispatch`.

## Folder Map

### Components

- `components/dispatch-assistant.tsx`
  Main client workspace. Owns tab state, chat state, input state, voice toggle, and API calls.

- `components/latest-insights.tsx`
  Shows latest customer, booking, ticket, and reference context from current assistant turn.

- `components/operations-dashboard.tsx`
  Fetches recent bookings and tickets using GET route and renders operations tables.

- `components/tool-trace.tsx`
  Shows every tool call with status, summary, arguments, and result payload.

- `components/prompt-library.tsx`
  Contains categorized demo prompts for testing flows quickly.

- `components/voice-player.tsx`
  Plays final assistant reply audio when voice is enabled.

- `components/project-overview.tsx`
  Intro card shown above demo.

### Server

- `server/dispatch-service.ts`
  Main orchestration loop. This is one of most important files.

- `server/tools.ts`
  Tool definitions shown to model plus tool execution dispatcher.

- `server/supabase.ts`
  Database layer. All queries and writes live here.

- `server/prompts.ts`
  System prompt, model names, voice config, and date-aware prompt builder.

- `server/types.ts`
  Shared TypeScript contracts for request, response, traces, artifacts, bookings, tickets, and tools.

### Content

- `content/supabase-schema.sql`
  Table definitions.

- `content/supabase-seed.sql`
  Seed data for demo rows.

- `content/test-prompts.md`
  Suggested prompts for testing.

- `content/how-it-was-built.ts`
  Build-story content used by project build page.

## End-to-End Request Flow

This is full flow when user sends message in Console tab.

### 1. User enters prompt in UI

Handled in:

- `components/dispatch-assistant.tsx`

Important state stored there:

- `messages`
- `input`
- `enableVoice`
- `traces`
- `artifacts`
- `audioBase64`
- `activeTab`

When user submits form, `handleSubmit()` sends POST request to:

- `/api/projects/home-services-dispatch`

Payload includes:

- `conversationId`
- `history`
- `message`
- `enableVoice`

### 2. Route handler validates request

Handled in:

- `src/app/api/projects/home-services-dispatch/route.ts`

`validateRequest()` checks:

- `history` is array
- roles are only `user` or `assistant`
- message is non-empty string

After validation, route calls:

- `runDispatchAssistant()`

### 3. Server orchestration starts

Handled in:

- `server/dispatch-service.ts`

This file:

- creates OpenAI client
- generates conversation id if missing
- builds today-aware system prompt for Dhaka timezone
- normalizes history into OpenAI message format
- starts tool-calling loop

### 4. OpenAI receives tools

The model call includes:

- `model`
- `messages`
- `tools: dispatchToolDefinitions`

Tool definitions come from:

- `server/tools.ts`

This is where LLM learns what actions it is allowed to request.

### 5. If model requests tools, server executes them

Inside `runDispatchAssistant()`:

- if assistant message contains `tool_calls`
- loop through each tool call
- execute each using `executeDispatchToolCall()`
- collect returned trace
- merge returned artifacts
- append tool result back into conversation
- call model again

This repeats until model returns natural-language answer with no more tool calls.

### 6. Voice generation happens last

If `enableVoice` is true:

- `generateVoiceReply()` calls OpenAI speech API
- final reply converted to base64 mp3
- returned to client in response payload

Voice is generated only for final assistant answer, not every tool event.

### 7. Client updates UI

After response returns to browser:

- assistant message appended to chat
- traces appended to Trace view
- latest artifacts shown in insight cards
- voice player receives new audio
- operations dashboard refresh key increments

That refresh key triggers bookings and tickets refetch in Operations tab.

## GET Route Flow For Operations Tab

The Operations tab does not depend only on latest chat artifacts.

It loads full recent data by calling:

- `GET /api/projects/home-services-dispatch`

That route runs:

- `listRecentBookings()`
- `listRecentTickets()`

Both live in:

- `server/supabase.ts`

This is why Operations tab can show real tables even if current chat turn did not touch bookings or tickets.

## Tool Calling Flow

The most important interview section is understanding how tools work.

### Tool definitions

Located in:

- `server/tools.ts`

Each tool has:

- `name`
- `description`
- `parameters`
- `execute()`

The tool schema is what the model sees.

### Tool execution

`executeDispatchToolCall()` does this:

1. checks that tool call type is `function`
2. reads tool name
3. parses JSON arguments from model
4. runs matching `execute()` handler
5. converts result into tool message format
6. builds trace object for UI
7. logs tool call in `tool_logs` if available

### Current tool list

- `search_services`
- `get_service_pricing`
- `find_customer`
- `create_customer`
- `check_availability`
- `create_booking`
- `get_booking`
- `reschedule_booking`
- `cancel_booking`
- `create_ticket`
- `search_policies`

### Why this matters

The model is not allowed to directly touch database. It can only ask for one of these tools. That is key architecture decision for safety and predictability.

## Database Flow

All database logic lives in:

- `server/supabase.ts`

This file is long, but that is intentional. It centralizes data access for this project.

### Important rule

The database layer is server-only.

It uses:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

That means:

- browser never gets service role key
- write operations stay on server
- model never has raw DB access

### Read operations in this file

- search service catalog
- load service by id
- find customer by email, phone, or name
- check availability slots
- get booking by id or customer email
- search policies
- list recent bookings
- list recent tickets

### Write operations in this file

- create customer
- create booking
- reschedule booking
- cancel booking
- create ticket
- log tool call

### Booking logic example

`createBooking()` does not only insert booking row.

It first:

1. loads service and customer
2. updates chosen slot from `open` to `booked`
3. inserts booking row
4. maps DB result into `BookingSummary`

That is real business workflow, not fake mock state.

### Reschedule logic example

`rescheduleBooking()`:

1. loads existing booking
2. reserves new slot
3. releases old slot
4. updates booking row with new slot and technician
5. marks booking as `rescheduled`

This is good interview point because it shows mutation sequencing.

## UI Flow

The UI is intentionally split into tabs so everything is not crammed into one panel.

### Console tab

Purpose:

- live operator chat
- send new request
- see latest artifacts only
- hear final voice reply

Files:

- `dispatch-assistant.tsx`
- `latest-insights.tsx`
- `voice-player.tsx`

### Operations tab

Purpose:

- see recent bookings table
- see recent tickets table
- understand business state beyond latest chat turn

File:

- `operations-dashboard.tsx`

### Trace tab

Purpose:

- inspect tool calling step-by-step
- prove assistant is actually using tools
- debug arguments and outputs

File:

- `tool-trace.tsx`

### Test Prompts tab

Purpose:

- keep demo scenarios ready
- reduce friction during presentation

File:

- `prompt-library.tsx`

## Data Model Summary

Schema lives in:

- `content/supabase-schema.sql`

Main tables:

- `customers`
- `services`
- `technicians`
- `availability_slots`
- `bookings`
- `tickets`
- `policies`
- `tool_logs`

### Relationship summary

- a booking belongs to one customer
- a booking belongs to one service
- a booking belongs to one technician
- a booking uses one availability slot
- a ticket belongs to one customer
- a ticket can optionally point to one service
- policies are standalone knowledge rows
- tool logs record model-requested tool activity

## Key Files To Read In Order

If you want to fully understand project, read files in this order.

### 1. Portfolio registration

- `src/features/projects/project-registry.ts`

Understand how dispatch project plugs into larger portfolio app.

### 2. API route

- `src/app/api/projects/home-services-dispatch/route.ts`

Understand entry point for GET and POST.

### 3. Orchestration loop

- `src/features/projects/dispatch/server/dispatch-service.ts`

This is heart of system.

### 4. Tool definitions and executor

- `src/features/projects/dispatch/server/tools.ts`

This explains model capabilities and how tool calls become server actions.

### 5. Database layer

- `src/features/projects/dispatch/server/supabase.ts`

This explains every real business operation.

### 6. Shared types

- `src/features/projects/dispatch/server/types.ts`

This helps decode response shapes and domain objects.

### 7. Main UI workspace

- `src/features/projects/dispatch/components/dispatch-assistant.tsx`

This explains how client interacts with backend.

### 8. Supporting UI components

- `components/latest-insights.tsx`
- `components/operations-dashboard.tsx`
- `components/tool-trace.tsx`
- `components/prompt-library.tsx`
- `components/voice-player.tsx`

### 9. Database schema and seed

- `content/supabase-schema.sql`
- `content/supabase-seed.sql`

These explain what operational data exists and how demo scenarios are possible.

## Typical Demo Scenarios

Prompt examples are also listed in:

- `content/test-prompts.md`

Main flows to show interviewer:

### 1. Policy lookup

Example:

```text
What is your cancellation policy and emergency electrical service fee?
```

Shows:

- policy tool lookup
- database read
- trace view usefulness

### 2. Pricing lookup

Example:

```text
What does AC repair cost in Dhaka?
```

Shows:

- service search
- pricing response

### 3. Booking creation

Example:

```text
Book AC repair for Sara Ahmed tomorrow afternoon in Dhaka. My email is sara@example.com.
```

Shows:

- customer lookup
- service lookup
- availability search
- booking creation
- slot mutation

### 4. Reschedule

Example:

```text
Reschedule booking 1002 to day after tomorrow in the morning.
```

Shows:

- booking lookup
- new slot selection
- old slot release
- booking update

### 5. Cancellation

Example:

```text
Cancel booking 1002 because customer is out of town.
```

Shows:

- cancellation mutation
- slot reopening

### 6. Ticket creation

Example:

```text
Create urgent ticket for sara@example.com. Subject: AC stopped working. Description: No cooling since last night.
```

Shows:

- customer lookup
- ticket write
- operations dashboard update

## How To Explain This In Interview

Use this structure.

### Short version

> The frontend is a tabbed dispatch workspace. The chat tab sends messages to a Next.js API route. The route validates input and calls a server-side orchestration function. That function sends the conversation and available tool definitions to OpenAI. If the model chooses a tool, the server executes a typed database function against Supabase, appends the result back into the conversation, and repeats until the model returns a final answer. The UI then renders the reply, latest operational artifacts, the trace of tool usage, and optionally a voice version of the final response. A separate GET path loads bookings and tickets for the operations view.

### Engineering points worth mentioning

- tool calling is server-orchestrated, not client-side
- model never writes database directly
- service role key stays on server
- UI exposes trace for transparency
- operations view is separate from chat for cleaner UX
- final reply voice is generated only once to keep complexity controlled

### Why this project is stronger than tutorial clone

- real write operations
- multiple tools instead of one lookup
- operational tables and traces
- modular feature folder design
- visible separation between AI reasoning and business execution

## Debugging Checklist

If something is broken, check these in order.

### Environment variables

Required:

- `OPENAI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

### Database setup

Make sure both ran:

- `content/supabase-schema.sql`
- `content/supabase-seed.sql`

### Route checks

If POST fails:

- check browser network tab for `/api/projects/home-services-dispatch`
- check terminal where `pnpm dev` is running

If GET fails:

- open Operations tab
- inspect request to same route with GET

### Easy first tests

Start with read-only prompts first:

```text
What does AC repair cost in Dhaka?
```

Then policy lookup:

```text
What is your cancellation policy and emergency electrical service fee?
```

Then mutation flows:

- booking
- reschedule
- cancel
- ticket

### What to verify in UI

- Console tab receives answer
- Trace tab shows tool usage
- Operations tab shows bookings and tickets
- Voice player works when enabled

### What to verify in Supabase

- bookings rows change after booking/reschedule/cancel
- tickets rows change after ticket creation
- availability slot status changes correctly
- tool logs populate if table exists and insert succeeds

## Tradeoffs In Current Version

- single-city only
- no user authentication yet
- no streaming tool events yet
- voice generated only for final response
- operations tables are recent rows, not full admin system
- service role is used because this is admin-style demo, not public user app

## Future Improvements

- add auth and role-based access
- add search/filter/sort on operations tables
- stream tool events live during response
- add notifications or email/SMS confirmation
- add map and route optimization
- add technician-facing workflow
- replace seed assumptions with more robust relational seed strategy
- add RLS if exposing non-admin reads to browser later

## Best Way To Learn This Code Quickly

If time is short, do this:

1. read `route.ts`
2. read `dispatch-service.ts`
3. read `tools.ts`
4. read `supabase.ts`
5. read `dispatch-assistant.tsx`
6. run one booking prompt and watch Trace tab
7. open Operations tab and verify database effect

That sequence will teach both backend flow and UX flow fast.
