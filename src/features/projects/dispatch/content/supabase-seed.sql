insert into services (name, category, description, base_price, duration_minutes, is_emergency_supported)
values
  ('AC Repair', 'hvac', 'Diagnose and repair home air-conditioning issues.', 120, 90, true),
  ('AC Tune-Up', 'hvac', 'Seasonal maintenance and performance tune-up.', 85, 60, false),
  ('Drain Cleaning', 'plumbing', 'Clear clogged sinks, tubs, and interior drains.', 95, 75, true),
  ('Pipe Leak Repair', 'plumbing', 'Locate and repair active residential pipe leaks.', 135, 90, true),
  ('Circuit Repair', 'electrical', 'Fix tripped breakers, dead outlets, and wiring faults.', 145, 90, true),
  ('Ceiling Fan Install', 'electrical', 'Install or replace standard ceiling fan units.', 110, 75, false),
  ('Washing Machine Repair', 'appliance', 'Diagnose and repair common washer failures.', 130, 90, false),
  ('Refrigerator Repair', 'appliance', 'Repair cooling and compressor-related refrigerator issues.', 150, 90, true)
on conflict (name) do nothing;

insert into technicians (full_name, specialty, service_zone, status)
values
  ('Imran Hossain', 'hvac', 'Dhaka North', 'active'),
  ('Sharif Uddin', 'plumbing', 'Dhaka Central', 'active'),
  ('Nusrat Jahan', 'electrical', 'Dhaka East', 'active'),
  ('Tariq Rahman', 'appliance', 'Dhaka West', 'active')
on conflict (full_name) do nothing;

insert into customers (full_name, email, phone, address_line, city, notes)
values
  ('Sara Ahmed', 'sara@example.com', '+8801700000001', '12 Banani Road', 'Dhaka', 'Prefers afternoon visits'),
  ('Rakib Hasan', 'rakib@example.com', '+8801700000002', '44 Dhanmondi Lane', 'Dhaka', null),
  ('Ayesha Karim', 'ayesha@example.com', '+8801700000003', '9 Gulshan Avenue', 'Dhaka', 'Has building access code'),
  ('Nafis Chowdhury', 'nafis@example.com', '+8801700000004', '88 Mirpur DOHS', 'Dhaka', null),
  ('Farzana Islam', 'farzana@example.com', '+8801700000005', '17 Uttara Sector 7', 'Dhaka', null),
  ('Rahat Kabir', 'rahat@example.com', '+8801700000006', '23 Bashundhara Block B', 'Dhaka', null),
  ('Mitu Sultana', 'mitu@example.com', '+8801700000007', '51 Mohammadpur Housing', 'Dhaka', null),
  ('Adnan Rahim', 'adnan@example.com', '+8801700000008', '7 Eskaton Garden', 'Dhaka', 'Needs evening appointments')
on conflict do nothing;

insert into policies (title, topic, body)
values
  ('Cancellation Window', 'cancellation', 'Bookings cancelled at least 12 hours before scheduled time incur no fee. Later cancellations may incur a $25 late cancellation charge.'),
  ('Emergency Service Fee', 'emergency', 'Emergency same-day dispatch adds a flat $45 surcharge when requested outside normal scheduling windows.'),
  ('Diagnostic Pricing', 'pricing', 'Quoted base prices cover standard labor windows. Parts and major material replacements are billed separately after technician approval.'),
  ('Service Warranty', 'warranty', 'Northline provides a 30-day labor warranty on completed repairs, excluding new damage or unrelated system failures.')
on conflict (title) do nothing;

insert into availability_slots (technician_id, service_date, start_at, end_at, status)
values
  (1, current_date + 1, timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '09:00'), timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '10:30'), 'open'),
  (1, current_date + 1, timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '14:00'), timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '15:30'), 'open'),
  (1, current_date + 2, timezone('Asia/Dhaka', (current_date + 2)::timestamp + time '17:30'), timezone('Asia/Dhaka', (current_date + 2)::timestamp + time '19:00'), 'open'),
  (2, current_date + 1, timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '10:00'), timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '11:15'), 'open'),
  (2, current_date + 1, timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '15:00'), timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '16:15'), 'open'),
  (2, current_date + 2, timezone('Asia/Dhaka', (current_date + 2)::timestamp + time '09:30'), timezone('Asia/Dhaka', (current_date + 2)::timestamp + time '10:45'), 'open'),
  (3, current_date + 1, timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '11:00'), timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '12:30'), 'open'),
  (3, current_date + 1, timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '18:00'), timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '19:30'), 'open'),
  (3, current_date + 2, timezone('Asia/Dhaka', (current_date + 2)::timestamp + time '14:30'), timezone('Asia/Dhaka', (current_date + 2)::timestamp + time '16:00'), 'open'),
  (4, current_date + 1, timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '09:30'), timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '11:00'), 'open'),
  (4, current_date + 1, timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '16:30'), timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '18:00'), 'open'),
  (4, current_date + 2, timezone('Asia/Dhaka', (current_date + 2)::timestamp + time '13:00'), timezone('Asia/Dhaka', (current_date + 2)::timestamp + time '14:30'), 'open')
on conflict (technician_id, start_at, end_at) do nothing;

insert into bookings (id, customer_id, service_id, technician_id, slot_id, issue_summary, status, scheduled_at, estimated_price)
overriding system value
values
  (1001, 1, 1, 1, 1, 'Bedroom AC not cooling', 'scheduled', timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '09:00'), 120),
  (1002, 2, 3, 2, 4, 'Kitchen sink clog', 'scheduled', timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '10:00'), 95),
  (1003, 3, 5, 3, 7, 'Breaker keeps tripping in living room', 'scheduled', timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '11:00'), 145),
  (1004, 4, 7, 4, 10, 'Washer drum not spinning', 'scheduled', timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '09:30'), 130),
  (1005, 5, 2, 1, 2, 'Annual AC tune-up', 'scheduled', timezone('Asia/Dhaka', (current_date + 1)::timestamp + time '14:00'), 85)
on conflict do nothing;

update availability_slots
set status = 'booked'
where id in (1, 2, 4, 7, 10);

insert into tickets (customer_id, service_id, priority, status, subject, description)
values
  (6, 5, 'urgent', 'open', 'Power outage in unit', 'Customer reports repeated outage in apartment kitchen.'),
  (7, 4, 'high', 'open', 'Pipe leak follow-up', 'Leak returned after previous repair. Customer requests senior technician.'),
  (8, 1, 'medium', 'open', 'AC noise complaint', 'Outdoor condenser making loud rattling sound after recent storm.')
on conflict do nothing;
