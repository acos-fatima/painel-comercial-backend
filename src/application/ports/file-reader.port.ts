export interface FileReaderPort {
  readText(fileName: string): Promise<string>;
}
