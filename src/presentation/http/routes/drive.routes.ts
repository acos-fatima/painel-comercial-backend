import { FastifyInstance } from "fastify";
import { listDrivePhotos } from "../../../service/drive/list-photos.service";
import { streamDriveFile } from "../../../service/drive/stream-file.service";

export async function driveRoutes(app: FastifyInstance) {
  // ✅ Lista para o front
  app.get("/drive/photos", async (req, reply) => {
    const { limit, pageToken } = req.query as { limit?: string; pageToken?: string };

    const data = await listDrivePhotos({
      limit: limit ? Number(limit) : 20,
      pageToken,
    });

    return reply.send(data);
  });

  app.get("/drive/photos/:id/content", async (req, reply) => {
    const { id } = req.params as { id: string };

    const { mimeType, stream } = await streamDriveFile(id);

    reply.header("Content-Type", mimeType);
    reply.header("Cache-Control", "public, max-age=3600");

    return reply.send(stream);
  });
}
