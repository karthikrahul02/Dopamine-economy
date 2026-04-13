import { LoggedActivity } from "@/lib/types";

const today = new Date();

function atHour(hour: number, minute: number) {
  const date = new Date(today);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const seededActivities: LoggedActivity[] = [
  {
    id: "a1",
    templateId: "instagram-scroll",
    label: "Instagram scrolling",
    kind: "intake",
    category: "social",
    duration: 18,
    timestamp: atHour(8, 40),
    source: "device",
  },
  {
    id: "a2",
    templateId: "study-session",
    label: "Study session",
    kind: "recovery",
    category: "study",
    duration: 35,
    timestamp: atHour(9, 10),
    source: "manual",
  },
  {
    id: "a3",
    templateId: "youtube-shorts",
    label: "YouTube Shorts",
    kind: "intake",
    category: "video",
    duration: 22,
    timestamp: atHour(13, 20),
    source: "device",
  },
  {
    id: "a4",
    templateId: "deep-work-sprint",
    label: "Deep work sprint",
    kind: "recovery",
    category: "deep-work",
    duration: 45,
    timestamp: atHour(15, 0),
    source: "manual",
  },
  {
    id: "a5",
    templateId: "gaming-session",
    label: "Gaming",
    kind: "intake",
    category: "gaming",
    duration: 28,
    timestamp: atHour(22, 10),
    source: "device",
  },
];
