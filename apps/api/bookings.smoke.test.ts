import { serve } from "@hono/node-server";
import { createBooking, createEventType } from "@call-calendar/sdk";
import { afterAll, beforeEach, expect, test } from "vitest";

import app, { resetBookings, resetClock, resetEventTypes, setClock } from "./src/app.ts";

const server = serve({
  fetch: app.fetch,
  port: 0,
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
});

beforeEach(() => {
  resetEventTypes();
  resetBookings();
  resetClock();
});

async function apiBaseUrl() {
  if (!server.listening) {
    await new Promise<void>((resolve) => {
      server.once("listening", () => {
        resolve();
      });
    });
  }

  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("expected the API to listen on a TCP port");
  }

  return `http://127.0.0.1:${address.port}`;
}

async function createThirtyMinuteType(baseUrl: string) {
  const created = await createEventType({
    baseUrl,
    body: {
      title: "Знакомство",
      description: "Короткий звонок, чтобы обсудить задачу.",
      durationMinutes: 30,
    },
  });
  expect(created.data?.id).toEqual(expect.any(String));
  return created.data!.id;
}

test("POST /bookings создаёт бронирование на свободный слот и возвращает 201", async () => {
  const baseUrl = await apiBaseUrl();
  setClock(() => new Date("2026-12-23T10:00:00+03:00"));
  const eventTypeId = await createThirtyMinuteType(baseUrl);

  const created = await createBooking({
    baseUrl,
    body: {
      eventTypeId,
      start: "2026-12-23T10:30:00+03:00",
      guestName: "Анна",
      guestEmail: "Anna@Example.com",
      guestNote: "Нужен созвон по задаче.",
    },
  });

  expect(created.error).toBeUndefined();
  expect(created.response?.status).toBe(201);
  expect(created.data).toEqual({
    id: expect.any(String),
    eventTypeId,
    start: "2026-12-23T10:30:00+03:00",
    end: "2026-12-23T11:00:00+03:00",
    guestName: "Анна",
    guestEmail: "Anna@Example.com",
    guestNote: "Нужен созвон по задаче.",
  });
  expect(created.data?.id.length).toBeGreaterThan(0);
});

test("POST /bookings без guestNote возвращает пустую строку", async () => {
  const baseUrl = await apiBaseUrl();
  setClock(() => new Date("2026-12-23T10:00:00+03:00"));
  const eventTypeId = await createThirtyMinuteType(baseUrl);

  const created = await createBooking({
    baseUrl,
    body: {
      eventTypeId,
      start: "2026-12-23T10:30:00+03:00",
      guestName: "Анна",
      guestEmail: "anna@example.com",
    },
  });

  expect(created.error).toBeUndefined();
  expect(created.response?.status).toBe(201);
  expect(created.data?.guestNote).toBe("");
});

test("POST /bookings обрезает имя и края email, сохраняя регистр email", async () => {
  const baseUrl = await apiBaseUrl();
  setClock(() => new Date("2026-12-23T10:00:00+03:00"));
  const eventTypeId = await createThirtyMinuteType(baseUrl);

  const created = await createBooking({
    baseUrl,
    body: {
      eventTypeId,
      start: "2026-12-23T10:30:00+03:00",
      guestName: "  Анна  ",
      guestEmail: "  Anna@Example.com  ",
    },
  });

  expect(created.response?.status).toBe(201);
  expect(created.data?.guestName).toBe("Анна");
  expect(created.data?.guestEmail).toBe("Anna@Example.com");
});

test.each([
  {
    name: "пустое имя",
    body: {
      guestName: "   ",
      guestEmail: "anna@example.com",
    },
  },
  {
    name: "имя длиннее 100 символов",
    body: {
      guestName: "а".repeat(101),
      guestEmail: "anna@example.com",
    },
  },
  {
    name: "email без формы адреса",
    body: {
      guestName: "Анна",
      guestEmail: "not-an-email",
    },
  },
  {
    name: "email длиннее 254 символов",
    body: {
      guestName: "Анна",
      guestEmail: `${"a".repeat(243)}@example.com`,
    },
  },
])(
  "POST /bookings с плохими контактами ($name) возвращает 400 validation_error",
  async ({ body }) => {
    const baseUrl = await apiBaseUrl();
    setClock(() => new Date("2026-12-23T10:00:00+03:00"));
    const eventTypeId = await createThirtyMinuteType(baseUrl);

    const created = await createBooking({
      baseUrl,
      body: {
        eventTypeId,
        start: "2026-12-23T10:30:00+03:00",
        ...body,
      },
    });

    expect(created.data).toBeUndefined();
    expect(created.response?.status).toBe(400);
    expect(created.error).toEqual({
      code: "validation_error",
      message: expect.any(String),
    });
    expect(created.error?.message.length).toBeGreaterThan(0);
  },
);

test("POST /bookings с неизвестным типом события возвращает 400 validation_error", async () => {
  const created = await createBooking({
    baseUrl: await apiBaseUrl(),
    body: {
      eventTypeId: "missing-type",
      start: "2026-12-23T10:30:00+03:00",
      guestName: "Анна",
      guestEmail: "anna@example.com",
    },
  });

  expect(created.data).toBeUndefined();
  expect(created.response?.status).toBe(400);
  expect(created.error).toEqual({
    code: "validation_error",
    message: expect.any(String),
  });
});

test.each([
  {
    name: "время вне сетки",
    start: "2026-12-23T10:15:00+03:00",
  },
  {
    name: "время вне окна записи",
    start: "2027-01-06T10:30:00+03:00",
  },
  {
    name: "время вне рабочих часов",
    start: "2026-12-23T18:00:00+03:00",
  },
  {
    name: "время в выходной",
    start: "2026-12-26T10:30:00+03:00",
  },
  {
    name: "уже начавшийся слот",
    start: "2026-12-23T09:30:00+03:00",
  },
])("POST /bookings с $name возвращает 400 validation_error", async ({ start }) => {
  const baseUrl = await apiBaseUrl();
  setClock(() => new Date("2026-12-23T10:00:00+03:00"));
  const eventTypeId = await createThirtyMinuteType(baseUrl);

  const created = await createBooking({
    baseUrl,
    body: {
      eventTypeId,
      start,
      guestName: "Анна",
      guestEmail: "anna@example.com",
    },
  });

  expect(created.data).toBeUndefined();
  expect(created.response?.status).toBe(400);
  expect(created.error).toEqual({
    code: "validation_error",
    message: expect.any(String),
  });
});

test("POST /bookings позволяет тому же email занять другой свободный слот", async () => {
  const baseUrl = await apiBaseUrl();
  setClock(() => new Date("2026-12-23T10:00:00+03:00"));
  const eventTypeId = await createThirtyMinuteType(baseUrl);

  const first = await createBooking({
    baseUrl,
    body: {
      eventTypeId,
      start: "2026-12-23T10:30:00+03:00",
      guestName: "Анна",
      guestEmail: "anna@example.com",
    },
  });
  const second = await createBooking({
    baseUrl,
    body: {
      eventTypeId,
      start: "2026-12-23T11:00:00+03:00",
      guestName: "Анна",
      guestEmail: "anna@example.com",
    },
  });

  expect(first.response?.status).toBe(201);
  expect(second.response?.status).toBe(201);
  expect(second.data?.start).toBe("2026-12-23T11:00:00+03:00");
});
