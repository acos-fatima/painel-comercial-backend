import type { FastifyInstance } from "fastify";
import { createGoogleCalendarClient } from "../../../infrastructure/google/google-calendar.client";
import { env } from "../../../infrastructure/config/env";

export async function calendarRoutes(app: FastifyInstance) {
  app.get("/calendar/events", async (req, reply) => {
    try {
      const calendarId = env.googleCalendarId;

      const calendar = createGoogleCalendarClient();
      
      const timeMin = new Date().toISOString();
      const timeMax = new Date(
        Date.now() + 60 * 24 * 60 * 60 * 1000
      ).toISOString();

      const { data } = await calendar.events.list({
        calendarId,
        timeMin,
        timeMax,
        singleEvents: true,
        orderBy: "startTime",
        maxResults: 50,
      });

      const events = (data.items ?? []).map((e) => ({
        id: e.id,
        title: e.summary ?? "",
        location: e.location ?? "",
        description: e.description ?? "",
        start: e.start?.dateTime ?? e.start?.date ?? null,
        end: e.end?.dateTime ?? e.end?.date ?? null,
        email: e.creator?.email ?? "",
      }));

      return reply.send({ events });

    } catch (err) {
      req.log.error({ err }, "calendar events failed");
      return reply.status(500).send({
        message: "Failed to fetch calendar events",
      });
    }
  });
}
