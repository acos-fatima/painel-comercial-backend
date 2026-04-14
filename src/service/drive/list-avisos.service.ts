import { env } from "../../infrastructure/config/env";
import { getDriveClient } from "../../lib/google-drive.lib";

export async function listDriveAvisos(params?: { limit?: number; pageToken?: string }) {
  if (!env.driveAvisosFolderId) throw new Error("DRIVE_AVISOS_FOLDER_ID not set");

  const drive = getDriveClient();
  const limit = Math.min(params?.limit ?? 20, 100);

  const res = await drive.files.list({
    q: `'${env.driveAvisosFolderId}' in parents
        and trashed=false
        and (mimeType contains 'image/' or mimeType contains 'video/')`,
    orderBy: "modifiedTime desc",
    pageSize: limit,
    pageToken: params?.pageToken,
    fields:
      "nextPageToken, files(id,name,mimeType,modifiedTime,createdTime,size,thumbnailLink)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });

  const files = (res.data.files ?? []).map((f) => {
    const mimeType = f.mimeType ?? "";
    const isVideo = mimeType.startsWith("video/");
    const isImage = mimeType.startsWith("image/");

    return {
      id: f.id!,
      name: f.name ?? null,
      mimeType,
      type: isVideo ? "video" : isImage ? "image" : "unknown",
      modifiedTime: f.modifiedTime ?? null,
      createdTime: f.createdTime ?? null,
      size: f.size ? Number(f.size) : null,
      thumbnailLink: f.thumbnailLink ?? null,
      contentUrl: `/drive/avisos/${f.id}/content`,
    };
  });

  return {
    nextPageToken: res.data.nextPageToken ?? null,
    files,
  };
}
