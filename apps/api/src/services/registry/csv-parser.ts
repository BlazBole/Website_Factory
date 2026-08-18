/**
 * Streaming RFC-4180 compatible parser for the OPSI PRS CSV.
 * The current public file is UTF-16LE with a BOM, quoted values and CRLF lines.
 * Parsing is streamed so the full registry is never loaded into memory.
 */
export class StreamingCsvParser {
  private readonly emittedRows: string[][] = [];
  private readonly currentRow: string[] = [];
  private field = '';
  private inQuotes = false;
  private pendingQuote = false;
  private skipNextLf = false;
  private firstCharacter = true;

  push(text: string): string[][] {
    this.emittedRows.length = 0;

    for (let index = 0; index < text.length; index += 1) {
      const character = text[index] ?? '';

      if (this.firstCharacter) {
        this.firstCharacter = false;
        if (character === '\uFEFF') continue;
      }

      if (this.inQuotes) {
        if (this.pendingQuote) {
          if (character === '"') {
            this.field += '"';
            this.pendingQuote = false;
            continue;
          }
          this.pendingQuote = false;
          this.inQuotes = false;
        } else if (character === '"') {
          this.pendingQuote = true;
          continue;
        } else {
          this.field += character;
          continue;
        }
      }

      if (this.skipNextLf) {
        this.skipNextLf = false;
        if (character === '\n') continue;
      }

      if (character === '"' && this.field.length === 0) {
        this.inQuotes = true;
      } else if (character === ',') {
        this.endField();
      } else if (character === '\r') {
        this.endRecord();
        this.skipNextLf = true;
      } else if (character === '\n') {
        this.endRecord();
      } else {
        this.field += character;
      }
    }

    return [...this.emittedRows];
  }

  finish(): string[][] {
    this.emittedRows.length = 0;
    if (this.pendingQuote) {
      this.pendingQuote = false;
      this.inQuotes = false;
    }
    if (this.field.length > 0 || this.currentRow.length > 0) this.endRecord();
    return [...this.emittedRows];
  }

  private endField(): void {
    this.currentRow.push(this.field);
    this.field = '';
  }

  private endRecord(): void {
    this.endField();
    if (this.currentRow.length > 1 || this.currentRow[0] !== '') {
      this.emittedRows.push([...this.currentRow]);
    }
    this.currentRow.length = 0;
  }
}

export async function* streamUtf16Csv(
  stream: ReadableStream<Uint8Array>,
): AsyncGenerator<{ rows: string[][]; downloadedBytes: number }> {
  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-16le', { fatal: false });
  const parser = new StreamingCsvParser();
  let downloadedBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      downloadedBytes += value.byteLength;
      const rows = parser.push(decoder.decode(value, { stream: true }));
      if (rows.length > 0) yield { rows, downloadedBytes };
    }

    const tail = decoder.decode();
    const rows = [...(tail ? parser.push(tail) : []), ...parser.finish()];
    if (rows.length > 0) yield { rows, downloadedBytes };
  } finally {
    reader.releaseLock();
  }
}
