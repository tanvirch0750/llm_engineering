export const MAX_AUDIO_FILE_SIZE = 20 * 1024 * 1024;

export const ALLOWED_AUDIO_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/wav",
  "audio/x-wav",
  "audio/webm",
  "audio/m4a",
] as const;

export type ActionItem = {
  task: string;
  owner: string;
  deadline: string;
};

export type MeetingMinutes = {
  title: string;
  summary: string;
  participants: string[];
  decisions: string[];
  actionItems: ActionItem[];
  risks: string[];
  openQuestions: string[];
  followUps: string[];
};

export type MeetingMinutesResponse = {
  fileName: string;
  transcript: string;
  minutes: MeetingMinutes;
  markdown: string;
};
