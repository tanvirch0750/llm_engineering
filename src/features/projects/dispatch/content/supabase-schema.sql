create table if not exists customers (
  id bigint generated always as identity primary key,
  full_name text not null,
  email text not null unique,
  phone text not null unique,
  address_line text not null,
  city text not null,
  notes text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists services (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  description text not null,
  base_price numeric(10, 2) not null,
  duration_minutes integer not null,
  is_emergency_supported boolean not null default false,
  unique(name)
);

create table if not exists technicians (
  id bigint generated always as identity primary key,
  full_name text not null,
  specialty text not null,
  service_zone text not null,
  status text not null default 'active',
  unique(full_name)
);

create table if not exists availability_slots (
  id bigint generated always as identity primary key,
  technician_id bigint not null references technicians(id) on delete cascade,
  service_date date not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  status text not null default 'open',
  unique(technician_id, start_at, end_at)
);

create table if not exists bookings (
  id bigint generated always as identity primary key,
  customer_id bigint not null references customers(id) on delete restrict,
  service_id bigint not null references services(id) on delete restrict,
  technician_id bigint not null references technicians(id) on delete restrict,
  slot_id bigint not null references availability_slots(id) on delete restrict,
  issue_summary text not null,
  status text not null default 'scheduled',
  scheduled_at timestamptz not null,
  estimated_price numeric(10, 2) not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists tickets (
  id bigint generated always as identity primary key,
  customer_id bigint not null references customers(id) on delete restrict,
  service_id bigint references services(id) on delete set null,
  priority text not null,
  status text not null default 'open',
  subject text not null,
  description text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists policies (
  id bigint generated always as identity primary key,
  title text not null,
  topic text not null,
  body text not null,
  unique(title)
);

create table if not exists tool_logs (
  id bigint generated always as identity primary key,
  conversation_id text not null,
  tool_name text not null,
  arguments_json jsonb not null,
  result_json jsonb not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_customers_email on customers(email);
create index if not exists idx_customers_phone on customers(phone);
create index if not exists idx_services_category on services(category);
create index if not exists idx_slots_service_date on availability_slots(service_date);
create index if not exists idx_bookings_customer on bookings(customer_id);
create index if not exists idx_bookings_status on bookings(status);
create index if not exists idx_tickets_customer on tickets(customer_id);
create index if not exists idx_policies_topic on policies(topic);
