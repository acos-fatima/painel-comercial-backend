import type { FastifyReply, FastifyRequest } from "fastify";
import { ReadSalesDashboardFromTxtUseCase } from "../../../application/use-cases/read-file-sales-dashboard-from-txt.use-case";

type Query = { path?: string };

export function makeReadfilesSalesDashboardController(useCase: ReadSalesDashboardFromTxtUseCase) {
  return async function handler(
    request: FastifyRequest<{ Querystring: Query }>,
    reply: FastifyReply,
  ) {
    const path = request.query.path;

    if (!path) {
      return reply.status(400).send({
        message: "Query param 'path' is required. Example: /files/dashboard?path=data.txt",
      });
    }

    try {
      const result = await useCase.execute({ path });
      return reply.status(200).send(result);
    } catch (err: any) {
      const msg = err?.message ?? String(err);

      // Ajuste simples: arquivo não encontrado -> 404
      if (typeof msg === "string" && msg.startsWith("File not found:")) {
        return reply.status(404).send({ message: "File not found", details: msg });
      }

      return reply.status(500).send({
        message: "Failed to process file",
        details: msg,
      });
    }
  };
}
