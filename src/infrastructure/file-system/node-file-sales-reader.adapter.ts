import fs from "node:fs/promises";
import path from "node:path";
import { FileReaderPort } from "../../application/ports/file-reader.port";
import { env } from "../config/env";

export class NodeFileSalesReaderAdapter implements FileReaderPort {
  async readText(fileName: string): Promise<string> {
  const basePath = env.filesBasePath2; // \\192.168.20.240\crm
  
  // Monta o path manualmente, sem usar path.join
  const fullPath = `${basePath}\\${fileName}`;

  console.log("fullPath-------------------");
  console.log(fullPath);

  try {
    return await fs.readFile(fullPath, "utf-8");
  } catch (err: any) {
    throw new Error(`File not found: ${fullPath}`);
  }
}
}
