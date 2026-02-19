import type { FastifyInstance } from "fastify";
import { google } from "googleapis";
import { env } from "../../../infrastructure/config/env";

export async function googleAuthRoutes(app: FastifyInstance) {
  app.get("/auth/google", async () => {
    if (!env.googleClientId || !env.googleClientSecret || !env.googleRedirectUri) {
      return {
        error: "Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URI",
      };
    }

    const oauth2Client = new google.auth.OAuth2(
      env.googleClientId,
      env.googleClientSecret,
      env.googleRedirectUri
    );

    const url = oauth2Client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: [
        "https://www.googleapis.com/auth/gmail.readonly",
        // se quiser junto:
        // "https://www.googleapis.com/auth/calendar.readonly",
      ],
    });

    return { url };
  });

  app.get("/auth/google/callback", async (req, reply) => {
    const code = (req.query as any)?.code as string | undefined;
    if (!code) return reply.status(400).send({ message: "Missing code" });

    const oauth2Client = new google.auth.OAuth2(
      env.googleClientId!,
      env.googleClientSecret!,
      env.googleRedirectUri!
    );

    const { tokens } = await oauth2Client.getToken(code);

    return reply.send({
      refresh_token: tokens.refresh_token,
      scope: tokens.scope,
    });
  });
}
