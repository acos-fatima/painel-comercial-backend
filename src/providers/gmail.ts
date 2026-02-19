import { google } from "googleapis";
import { env } from "../infrastructure/config/env";

function getOAuthClient() {
  const oauth2 = new google.auth.OAuth2(
    env.googleClientId,
    env.googleClientSecret,
    env.googleRedirectUri
  );

  oauth2.setCredentials({ refresh_token: env.googleRefreshToken });
  return oauth2;
}

export function getGmailClient() {
  const auth = getOAuthClient();
  return google.gmail({ version: "v1", auth });
}

function decodeBase64Url(data: string) {
  const b64 = data.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(b64, "base64").toString("utf-8");
}

function findPartByMime(parts: any[] | undefined, mimeType: string): any | null {
  if (!parts) return null;
  for (const p of parts) {
    if (p.mimeType === mimeType) return p;
    const deep = findPartByMime(p.parts, mimeType);
    if (deep) return deep;
  }
  return null;
}

export function extractHtmlFromMessagePayload(payload: any): string | null {
  // 1) quando o body já vem direto
  if (payload?.mimeType === "text/html" && payload?.body?.data) {
    return decodeBase64Url(payload.body.data);
  }

  // 2) multipart: procura text/html
  const htmlPart = findPartByMime(payload?.parts, "text/html");
  if (htmlPart?.body?.data) {
    return decodeBase64Url(htmlPart.body.data);
  }

  return null;
}
