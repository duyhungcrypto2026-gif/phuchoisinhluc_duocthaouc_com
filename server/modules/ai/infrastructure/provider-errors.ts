import { AppError } from "../../../kernel/errors";

/** Câu báo lỗi cho người quản trị. Không kèm câu trả lời gốc vì có nơi nhắc lại một phần khoá API. */
export function providerError(provider: string, status: number | undefined): AppError {
  if (status === 401 || status === 403) return new AppError("unavailable", `${provider} không nhận khoá API này, hoặc khoá chưa được phép dùng model đã chọn.`);
  if (status === 402 || status === 429) return new AppError("unavailable", `${provider} báo hết hạn mức hoặc hết tiền. Hãy kiểm tra phần thanh toán trong tài khoản ${provider}.`);
  if (status === 400 || status === 404) return new AppError("unavailable", `${provider} không chạy được model đã chọn. Hãy tải danh sách model và chọn lại.`);
  return new AppError("unavailable", `${provider} chưa trả lời. Hãy thử lại sau ít phút.`);
}

export const emptyAnswer = (provider: string) => new AppError("unavailable", `${provider} trả về nội dung trống hoặc bị cắt giữa chừng. Hãy thử lại hoặc đổi model.`);

const TIMEOUT_MS = 240_000;

export async function requestJson<Result>(provider: string, url: string, headers: Record<string, string>, body?: unknown): Promise<Result> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: body === undefined ? "GET" : "POST",
      headers: { ...headers, ...(body === undefined || body instanceof FormData ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw providerError(provider, undefined);
  }
  if (!response.ok) {
    console.error(`${provider} trả về mã ${response.status}`);
    throw providerError(provider, response.status);
  }
  return (await response.json()) as Result;
}
