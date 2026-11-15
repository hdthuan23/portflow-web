import axios from "axios";

import { http } from "@/shared/lib/http";

export interface ContractPdf {
  content: Blob;
  draft: boolean;
  sha256: string;
}

export async function fetchDocumentPdf(path: string): Promise<ContractPdf> {
  try {
    const response = await http.get<Blob>(path, { responseType: "blob", timeout: 30_000 });
    const draft = response.headers["x-document-draft"];
    const sha256 = response.headers["x-document-sha256"];
    if (
      (draft !== "true" && draft !== "false") ||
      typeof sha256 !== "string" ||
      !/^[a-f0-9]{64}$/i.test(sha256)
    )
      throw new Error("Phản hồi PDF thiếu thông tin xác thực bản nháp/bản chính.");
    return { content: response.data, draft: draft === "true", sha256 };
  } catch (error) {
    // Axios also returns application/problem+json as a Blob for PDF requests.
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        // Keep the original HTTP failure if the server did not send JSON.
      }
    }
    throw error;
  }
}
