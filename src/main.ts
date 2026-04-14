import Fastify from "fastify";
import { env } from "./infrastructure/config/env";
import { fileRoutes } from "./presentation/http/routes/file.routes";
import { calendarRoutes } from "./presentation/http/routes/calendar.routes";
import { googleAuthRoutes } from "./presentation/http/routes/google-auth.routes";
import { gmailRoutes } from "./presentation/http/routes/gmail.routes";
import { driveRoutes } from "./presentation/http/routes/drive.routes";
import { driveAvisosRoutes } from "./presentation/http/routes/drive-avisos.routes";
import { fileSalesRoutes } from "./presentation/http/routes/file-sales.routes";

async function bootstrap() {
  const app = Fastify({ logger: true });

  await app.register(fileRoutes);
  await app.register(fileSalesRoutes);
  
  await app.register(calendarRoutes);

  await app.register(googleAuthRoutes);
  await app.register(gmailRoutes);
  
  await app.register(driveRoutes);
  await app.register(driveAvisosRoutes);

  await app.listen({ port: env.port, host: "0.0.0.0" });
  
}

bootstrap();
