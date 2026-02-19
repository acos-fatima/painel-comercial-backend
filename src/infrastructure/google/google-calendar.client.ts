import { google } from "googleapis";
import { env } from "../config/env";

export function createGoogleCalendarClient() {
  // ✅ prioridade total pro JSON
  if (env.googleServiceAccountJson && env.googleServiceAccountJson.trim().startsWith("{")) {
    const creds = JSON.parse(env.googleServiceAccountJson);

    const auth = new google.auth.JWT({
      email: creds.client_email,
      key: (creds.private_key as string).replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/calendar.readonly"],
    });

    return google.calendar({ version: "v3", auth });
  }

  // fallback local: arquivo
  const auth = new google.auth.GoogleAuth({
    keyFile: env.googleCredentialsPath,
    scopes: ["https://www.googleapis.com/auth/calendar.readonly"],
  });

  return google.calendar({ version: "v3", auth });
}
