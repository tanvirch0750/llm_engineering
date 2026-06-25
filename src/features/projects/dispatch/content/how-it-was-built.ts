export const dispatchBuildSections = [
  {
    title: "Problem Selection",
    body: "This project deliberately avoids tutorial-clone feel. Airline price lookup is useful for learning tool calling, but home-services dispatch shows more credible product value: real booking mutations, customer records, scheduling constraints, support tickets, and policy retrieval in one operational workflow.",
  },
  {
    title: "Project Boundaries",
    body: "Feature code is isolated under `src/features/projects/dispatch/` so portfolio can keep growing without route files turning into grab-bags. UI components, prompt constants, server orchestration, Supabase access, and project-specific content all stay grouped under single project folder while shared shell and registry remain app-level.",
  },
  {
    title: "Tool Calling Loop",
    body: "Core execution mirrors notebook learning path but upgrades it into typed production-style flow. Route handler validates payload, builds message history, calls OpenAI with function definitions, executes returned tools server-side, appends tool outputs back into conversation, and loops until model returns final assistant text or safety limit is reached.",
  },
  {
    title: "Supabase Write Safety",
    body: "Database writes never happen from model text directly. Assistant can only trigger narrow server-owned tools such as `create_booking`, `reschedule_booking`, or `create_ticket`. Each tool validates arguments, uses service-role Supabase client on server, and returns structured JSON. This keeps secret access and mutation rules outside browser and outside prompt space.",
  },
  {
    title: "Operational Data Model",
    body: "Schema is intentionally small but realistic: customers, services, technicians, availability slots, bookings, tickets, policies, and optional tool logs. That shape is enough to support real booking workflows, support escalation, policy answers, and reviewer-friendly demo data without inventing needless enterprise complexity.",
  },
  {
    title: "Traceable UX",
    body: "Project does not hide orchestration behind chat bubbles. Right-side trace panel exposes every tool call with arguments and results, while summary cards surface latest customer, booking, ticket, service, availability, and policy artifacts. Reviewer can verify that assistant is operating on structured data instead of pretending to.",
  },
  {
    title: "Voice Integration",
    body: "Voice support is added after final assistant response, not during each tool step. Once tool loop completes, server generates single TTS reply with OpenAI audio API and sends base64 payload back to client. That keeps UI simpler, cost lower, and multimodal value obvious without making orchestration fragile.",
  },
  {
    title: "Scaling Path",
    body: "Single-city dispatch keeps first version focused. Natural next steps would be authentication, SMS notifications, technician-side views, routing optimization, payment collection, or multi-zone scheduling. Current architecture already separates concerns enough that those additions can land as isolated modules instead of rewrites.",
  },
];
