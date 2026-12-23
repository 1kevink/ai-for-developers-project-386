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

type Slot = {
  start: string;
  end: string;
};

const MOSCOW_OFFSET_MS = 3 * 60 * 60 * 1000;
const BOOKING_WINDOW_DAYS = 14;
const WORKDAY_START_MINUTES = 9 * 60;
const WORKDAY_END_MINUTES = 18 * 60;

const eventTypes: EventType[] = [];
let clockNow = () => new Date();

export function resetEventTypes() {
  eventTypes.length = 0;
}

export function setClock(now: () => Date) {
  clockNow = now;
}

export function resetClock() {
  clockNow = () => new Date();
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

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function moscowDateParts(instant: Date) {
  const shifted = new Date(instant.getTime() + MOSCOW_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
  };
}

function addCalendarDays(year: number, month: number, day: number, days: number) {
  const shifted = new Date(Date.UTC(year, month, day + days));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
  };
}

function moscowInstant(year: number, month: number, day: number, minutesFromMidnight: number) {
  const hours = Math.floor(minutesFromMidnight / 60);
  const minutes = minutesFromMidnight % 60;
  return new Date(Date.UTC(year, month, day, hours, minutes) - MOSCOW_OFFSET_MS);
}

function formatMoscow(year: number, month: number, day: number, minutesFromMidnight: number) {
  const hours = Math.floor(minutesFromMidnight / 60);
  const minutes = minutesFromMidnight % 60;
  return `${year}-${pad(month + 1)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00+03:00`;
}

function listFreeSlots(durationMinutes: number): Slot[] {
  const now = clockNow();
  const today = moscowDateParts(now);
  const slots: Slot[] = [];

  for (let offset = 0; offset < BOOKING_WINDOW_DAYS; offset += 1) {
    const date = addCalendarDays(today.year, today.month, today.day, offset);
    if (date.weekday === 0 || date.weekday === 6) {
      continue;
    }

    for (
      let startMinutes = WORKDAY_START_MINUTES;
      startMinutes + durationMinutes <= WORKDAY_END_MINUTES;
      startMinutes += durationMinutes
    ) {
      const startInstant = moscowInstant(date.year, date.month, date.day, startMinutes);
      if (startInstant.getTime() <= now.getTime()) {
        continue;
      }

      slots.push({
        start: formatMoscow(date.year, date.month, date.day, startMinutes),
        end: formatMoscow(date.year, date.month, date.day, startMinutes + durationMinutes),
      });
    }
  }

  return slots;
}

const app = new Hono();

app.get("/health", (c) => {
  return c.json({ status: "ok" as const });
});

app.get("/event-types", (c) => {
  return c.json(eventTypes);
});

app.get("/event-types/:eventTypeId", (c) => {
  const eventType = eventTypes.find((item) => item.id === c.req.param("eventTypeId"));
  if (eventType === undefined) {
    return c.json(validationError("Тип события не найден."), 400);
  }
  return c.json(eventType);
});

app.get("/event-types/:eventTypeId/slots", (c) => {
  const eventType = eventTypes.find((item) => item.id === c.req.param("eventTypeId"));
  if (eventType === undefined) {
    return c.json(validationError("Тип события не найден."), 400);
  }
  return c.json(listFreeSlots(eventType.durationMinutes));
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
