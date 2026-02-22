import fs from "node:fs/promises";
import path from "node:path";
import { FileReaderPort } from "../../application/ports/file-reader.port";
import { env } from "../config/env";

export class NodeFileSalesReaderAdapter implements FileReaderPort {
  async readText(fileName: string): Promise<string> {
    const basePath = path.resolve(process.cwd(), env.filesBasePath2);
    const fullPath = path.join(basePath, fileName);
    if (!fullPath.startsWith(basePath)) {
      throw new Error("Invalid file path");
    }

    try {
      await fs.access(fullPath);
    } catch {
      throw new Error(`File not found: ${fullPath}`);
    }
    
    return fs.readFile(fullPath, "utf-8");
  }
}
