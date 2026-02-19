import { google } from "googleapis";
import { env } from "../infrastructure/config/env";

const DRIVE_SCOPES = ["https://www.googleapis.com/auth/drive.readonly"];

export function getDriveClient() {
  // ✅ Render: JSON do DRIVE
  if (env.driveServiceAccountJson) {
    const creds = JSON.parse(env.driveServiceAccountJson);

    if (creds.private_key) {
      creds.private_key = creds.private_key.replace(/\\n/g, "\n");
    }

    const auth = new google.auth.GoogleAuth({
      credentials: creds,
      scopes: DRIVE_SCOPES,
    });

    return google.drive({ version: "v3", auth });
  }

  // ✅ Local: arquivo do DRIVE
  if (env.driveCredentialsPath) {
    const auth = new google.auth.GoogleAuth({
      keyFile: env.driveCredentialsPath,
      scopes: DRIVE_SCOPES,
    });

    return google.drive({ version: "v3", auth });
  }

  throw new Error("Drive credentials not configured.");
}
