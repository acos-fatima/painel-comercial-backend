import { FastifyInstance } from "fastify";
import { listDriveAvisos } from "../../../service/drive/list-avisos.service";
import { streamDriveFile } from "../../../service/drive/stream-file.service";

export async function driveAvisosRoutes(app: FastifyInstance) {
  app.get("/drive/avisos", async (req, reply) => {
    const { limit, pageToken } = req.query as { limit?: string; pageToken?: string };

    const data = await listDriveAvisos({
      limit: limit ? Number(limit) : 20,
      pageToken,
    });

    return reply.send(data);
  });

  app.get("/drive/avisos/:id/content", async (req, reply) => {
    const { id } = req.params as { id: string };

    const { mimeType, stream } = await streamDriveFile(id);

    reply.header("Content-Type", mimeType);
    reply.header("Cache-Control", "public, max-age=3600");

    return reply.send(stream);
  });
}
