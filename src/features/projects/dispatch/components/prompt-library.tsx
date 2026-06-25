import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const promptGroups = [
  {
    title: "Read workflows",
    prompts: [
      "What is your cancellation policy and emergency electrical service fee?",
      "What does AC repair cost in Dhaka?",
      "Show latest booking for rakib@example.com",
      "Find customer ayesha@example.com and tell me her latest booking.",
    ],
  },
  {
    title: "Booking workflows",
    prompts: [
      "Book AC repair for Sara Ahmed tomorrow afternoon in Dhaka. My email is sara@example.com.",
      "Book drain cleaning for Rakib tomorrow morning. His email is rakib@example.com.",
      "Reschedule booking 1002 to day after tomorrow in the morning.",
      "Cancel booking 1002 because customer is out of town.",
    ],
  },
  {
    title: "Support workflows",
    prompts: [
      "Create urgent ticket for sara@example.com. Subject: AC stopped working. Description: No cooling since last night.",
      "I need emergency electrical help tomorrow evening in Dhaka. My email is ayesha@example.com.",
    ],
  },
];

export function PromptLibrary({ onUsePrompt }: { onUsePrompt: (prompt: string) => void }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {promptGroups.map((group) => (
        <Card key={group.title} className="border border-border bg-card/85">
          <CardHeader>
            <CardTitle className="text-2xl">{group.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {group.prompts.map((prompt) => (
              <div key={prompt} className="rounded-lg border border-border bg-background/65 p-4">
                <p className="font-mono text-xs leading-6 text-foreground/90">{prompt}</p>
                <Button className="mt-3" size="sm" variant="outline" onClick={() => onUsePrompt(prompt)}>
                  Use prompt in console
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
