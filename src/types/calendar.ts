export type EventType = "EVENT" | "HOLIDAY" | "EXAM";

export interface CalendarEvent {
  id: string;
  tenantId: string;
  title: string;
  date: string;
  type: EventType;
  createdAt: string;
}
