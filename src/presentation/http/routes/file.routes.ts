import type { FastifyInstance } from "fastify";

import { NodeFileReaderAdapter } from "../../../infrastructure/file-system/node-file-reader.adapter";
import { BrBusinessDaysService } from "../../../infrastructure/calendar/br-business-days.service";
import { ReadSalesDashboardFromTxtUseCase } from "../../../application/use-cases/read-sales-dashboard-from-txt.use-case";

import { makeReadSalesDashboardController } from "../controllers/read-sales-dashboard.controller";

export async function fileRoutes(app: FastifyInstance) {
  const fileReader = new NodeFileReaderAdapter();
  const businessDays = new BrBusinessDaysService(); 
  const useCase = new ReadSalesDashboardFromTxtUseCase(fileReader, businessDays);

  app.get("/files/dashboard", makeReadSalesDashboardController(useCase));
}
