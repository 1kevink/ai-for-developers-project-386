import { Hono } from "hono";

type EventType = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
};

const eventTypes: EventType[] = [];

const app = new Hono();

app.get("/health", (c) => {
  return c.json({ status: "ok" as const });
});

app.get("/event-types", (c) => {
  return c.json(eventTypes);
});

export default app;
