# Northline Dispatch Test Prompts

Run schema first, then seed file.

Recommended test order:

1. `What is your cancellation policy and emergency electrical service fee?`
2. `What does AC repair cost in Dhaka?`
3. `Show latest booking for rakib@example.com`
4. `Book AC repair for Sara Ahmed tomorrow afternoon in Dhaka. My email is sara@example.com.`
5. `Book drain cleaning for Rakib tomorrow morning. His email is rakib@example.com.`
6. `Reschedule booking 1002 to day after tomorrow in the morning.`
7. `Cancel booking 1002 because customer is out of town.`
8. `Create urgent ticket for sara@example.com. Subject: AC stopped working. Description: No cooling since last night.`
9. `Find customer ayesha@example.com and tell me her latest booking.`
10. `I need emergency electrical help tomorrow evening in Dhaka. My email is ayesha@example.com.`

Expected effects:

- prompts 1-3: read-only tool calls
- prompts 4-6: booking writes and slot updates
- prompt 7: cancellation write and slot release
- prompt 8: ticket write
- prompts 9-10: customer lookup plus booking/ticket or availability flow
