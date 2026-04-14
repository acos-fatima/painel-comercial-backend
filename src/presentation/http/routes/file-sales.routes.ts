import type { FastifyInstance } from "fastify";

import { NodeFileSalesReaderAdapter } from "../../../infrastructure/file-system/node-file-sales-reader.adapter";
import { BrBusinessDaysService } from "../../../infrastructure/calendar/br-business-days.service";
import { ReadSalesDashboardFromTxtUseCase } from "../../../application/use-cases/read-file-sales-dashboard-from-txt.use-case";

import { makeReadfilesSalesDashboardController } from "../controllers/read-file-sales-dashboard.controller";

export async function fileSalesRoutes(app: FastifyInstance) {
  const fileReader = new NodeFileSalesReaderAdapter();

  const businessDays = new BrBusinessDaysService(); 
  const useCase = new ReadSalesDashboardFromTxtUseCase(fileReader, businessDays);
  
  app.get("/file-sales/dashboard", makeReadfilesSalesDashboardController(useCase));
}
