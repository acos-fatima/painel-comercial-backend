import { getDriveClient } from "../../lib/google-drive.lib";

export async function streamDriveFile(fileId: string) {
  const drive = getDriveClient();

  // pega mime e nome (para headers corretos)
  const meta = await drive.files.get({
    fileId,
    fields: "mimeType,name",
  });

  const media = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "stream" }
  );

  return {
    mimeType: meta.data.mimeType || "application/octet-stream",
    name: meta.data.name || fileId,
    stream: media.data,
  };
}
