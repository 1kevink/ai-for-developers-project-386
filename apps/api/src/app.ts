import { Hono } from "hono";

type EventType = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
};

type CreateEventTypeRequest = {
  title: string;
  description: string;
  durationMinutes: number;
};

const eventTypes: EventType[] = [];

export function resetEventTypes() {
  eventTypes.length = 0;
}

function validationError(message: string) {
  return { code: "validation_error" as const, message };
}

function parseCreateEventTypeRequest(body: unknown): CreateEventTypeRequest | { error: string } {
  if (body === null || typeof body !== "object") {
    return { error: "Тело запроса должно быть объектом." };
  }

  const { title, description, durationMinutes } = body as Record<string, unknown>;

  if (typeof title !== "string" || title.length < 1 || title.length > 100) {
    return { error: "Название должно быть непустой строкой до 100 символов." };
  }

  if (typeof description !== "string" || description.length > 1000) {
    return { error: "Описание должно быть строкой до 1000 символов." };
  }

  if (
    typeof durationMinutes !== "number" ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 5 ||
    durationMinutes > 480
  ) {
    return { error: "Длительность должна быть целым числом от 5 до 480 минут." };
  }

  return { title, description, durationMinutes };
}

const app = new Hono();

app.get("/health", (c) => {
  return c.json({ status: "ok" as const });
});

app.get("/event-types", (c) => {
  return c.json(eventTypes);
});

app.post("/event-types", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(validationError("Тело запроса должно быть JSON."), 400);
  }

  const parsed = parseCreateEventTypeRequest(body);
  if ("error" in parsed) {
    return c.json(validationError(parsed.error), 400);
  }

  const eventType: EventType = {
    id: crypto.randomUUID(),
    title: parsed.title,
    description: parsed.description,
    durationMinutes: parsed.durationMinutes,
  };
  eventTypes.push(eventType);
  return c.json(eventType, 201);
});

export default app;
