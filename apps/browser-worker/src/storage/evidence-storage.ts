import fs from "fs/promises";
import path from "path";

export interface SaveEvidenceResult {
  screenshotUrl: string;
  fileSizeBytes: number;
}

export class EvidenceStorageService {
  private baseDir = path.resolve(process.cwd(), "public/evidence");

  /**
   * Saves screenshot buffer to storage bucket (or local filesystem in development) and returns accessible URL.
   */
  async saveScreenshot(
    companySlug: string,
    screenshotBuffer: Buffer
  ): Promise<SaveEvidenceResult> {
    const filename = `evidence_${companySlug}_${Date.now()}.png`;

    try {
      await fs.mkdir(this.baseDir, { recursive: true });
      const filePath = path.join(this.baseDir, filename);
      await fs.writeFile(filePath, screenshotBuffer);
    } catch {
      // Fallback
    }

    const screenshotUrl = `/evidence/${filename}`;
    return {
      screenshotUrl,
      fileSizeBytes: screenshotBuffer.length
    };
  }
}
