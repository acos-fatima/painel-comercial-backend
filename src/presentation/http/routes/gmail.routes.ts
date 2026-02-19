import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { env } from "../../../infrastructure/config/env"
import { getGmailClient, extractHtmlFromMessagePayload } from "../../../providers/gmail";
import { parseInfometHeadlines } from "../../../utils/infomet";

export async function gmailRoutes(app: FastifyInstance) {
  app.get("/gmail/infomet/latest", async (request, reply) => {
    const querySchema = z.object({
      max: z.coerce.number().min(1).max(20).default(20),
      from: z.string().default(env.emailObservabilidade),
    });

    const { max, from } = querySchema.parse(request.query);

    const gmail = getGmailClient();

    // pega o mais recente do remetente
    const list = await gmail.users.messages.list({
      userId: "me",
      q: `from:${from}`,
      maxResults: 1,
    });

    const messageId = list.data.messages?.[0]?.id;
    if (!messageId) {
      return reply.code(404).send({
        ok: false,
        message: `Nenhum e-mail encontrado de ${from}`,
      });
    }

    const msg = await gmail.users.messages.get({
      userId: "me",
      id: messageId,
      format: "full",
    });

    const payload = msg.data.payload;
    const headers = payload?.headers ?? [];

    const subject = headers.find((h: any) => h.name?.toLowerCase() === "subject")?.value ?? null;
    const date = headers.find((h: any) => h.name?.toLowerCase() === "date")?.value ?? null;

    const html = extractHtmlFromMessagePayload(payload);

    if (!html) {
      return reply.code(422).send({
        ok: false,
        message: "Não encontrei a parte HTML nesse e-mail.",
        meta: { subject, date, messageId },
      });
    }

    const parsed = parseInfometHeadlines(html);

    return reply.send({
      ok: true,
      meta: {
        from,
        subject,
        date,
        messageId,
      },
      highlight: parsed.highlight,
      items: parsed.items.slice(0, max),
    });
  });
}
