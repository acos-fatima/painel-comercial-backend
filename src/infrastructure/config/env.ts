import "dotenv/config";
import { z } from "zod";

const envSchema = z
  .object({
    PORT: z.coerce.number().default(3333),
    FILES_BASE_PATH: z.string().min(1).default("./storage"),
    FILES_BASE_PATH2:z.string().min(1).default("./storage"),
    ENABLE_GOOGLE: z.coerce.boolean().default(false),

    // ===== CALENDAR =====
    GOOGLE_CALENDAR_ID: z.string().optional(),

    // ===== SERVICE ACCOUNT (Calendar) =====
    GOOGLE_SERVICE_ACCOUNT_JSON: z.string().optional(),
    GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(), // local (path)

    // ===== DRIVE (Service Account separada) =====
    DRIVE_SERVICE_ACCOUNT_JSON: z.string().optional(),
    GOOGLE_APPLICATION_CREDENTIALS_DRIVE: z.string().optional(), // local (path)

    DRIVE_METAS_FOLDER_ID: z.string().optional(),
    DRIVE_FOTOS_FOLDER_ID: z.string().optional(),
    DRIVE_AVISOS_FOLDER_ID: z.string().optional(),

    // ===== OAUTH (GMAIL) =====
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    GOOGLE_REDIRECT_URI: z.string().optional(),
    GOOGLE_REFRESH_TOKEN: z.string().optional(),

    EMAIL_OBSERVABILIDADE: z.string().email(),
  })
  .superRefine((d, ctx) => {
    if (!d.ENABLE_GOOGLE) return;

    // Drive precisa de credencial + folder ids
    const hasDriveCred = !!d.DRIVE_SERVICE_ACCOUNT_JSON || !!d.GOOGLE_APPLICATION_CREDENTIALS_DRIVE;
    if (!hasDriveCred) {
      ctx.addIssue({
        code: "custom",
        message:
          "ENABLE_GOOGLE=true: configure Drive credentials (DRIVE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS_DRIVE)",
      });
    }
    if (!d.DRIVE_FOTOS_FOLDER_ID) {
      ctx.addIssue({ code: "custom", message: "DRIVE_FOTOS_FOLDER_ID is required" });
    }
    if (!d.DRIVE_METAS_FOLDER_ID) {
      ctx.addIssue({ code: "custom", message: "DRIVE_METAS_FOLDER_ID is required" });
    }

    // Gmail OAuth (se você for ler e-mail)
    const wantsGmailOAuth =
      !!d.GOOGLE_CLIENT_ID ||
      !!d.GOOGLE_CLIENT_SECRET ||
      !!d.GOOGLE_REDIRECT_URI ||
      !!d.GOOGLE_REFRESH_TOKEN;

    if (wantsGmailOAuth) {
      const hasFullOAuth =
        !!d.GOOGLE_CLIENT_ID &&
        !!d.GOOGLE_CLIENT_SECRET &&
        !!d.GOOGLE_REDIRECT_URI &&
        !!d.GOOGLE_REFRESH_TOKEN;

      if (!hasFullOAuth) {
        ctx.addIssue({
          code: "custom",
          message:
            "Gmail OAuth incomplete: set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI, GOOGLE_REFRESH_TOKEN",
        });
      }
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.format());
  process.exit(1);
}

export const env = {
  port: parsed.data.PORT,
  filesBasePath: parsed.data.FILES_BASE_PATH,
  filesBasePath2: parsed.data.FILES_BASE_PATH2,
  enableGoogle: parsed.data.ENABLE_GOOGLE,

  googleCalendarId: parsed.data.GOOGLE_CALENDAR_ID,
  googleServiceAccountJson: parsed.data.GOOGLE_SERVICE_ACCOUNT_JSON,
  googleCredentialsPath: parsed.data.GOOGLE_APPLICATION_CREDENTIALS,

  driveServiceAccountJson: parsed.data.DRIVE_SERVICE_ACCOUNT_JSON,
  driveCredentialsPath: parsed.data.GOOGLE_APPLICATION_CREDENTIALS_DRIVE,
  driveMetasFolderId: parsed.data.DRIVE_METAS_FOLDER_ID,
  driveFotosFolderId: parsed.data.DRIVE_FOTOS_FOLDER_ID,
  driveAvisosFolderId: parsed.data.DRIVE_AVISOS_FOLDER_ID,

  googleClientId: parsed.data.GOOGLE_CLIENT_ID,
  googleClientSecret: parsed.data.GOOGLE_CLIENT_SECRET,
  googleRedirectUri: parsed.data.GOOGLE_REDIRECT_URI,
  googleRefreshToken: parsed.data.GOOGLE_REFRESH_TOKEN,

  emailObservabilidade: parsed.data.EMAIL_OBSERVABILIDADE,
};
