import { isAiImage } from "../../../shared/images";

type Props = { src: string; text?: string | null; credit?: { name: string; url: string } | null };

/** Dòng dưới ảnh: chú thích, nhãn ảnh AI và nguồn ảnh. */
export function ImageCredit({ src, text, credit }: Props) {
  const byAi = isAiImage(src);
  if (!text && !byAi && !credit) return null;
  return (
    <figcaption className="mt-2 text-center text-sm text-muted">
      {text}
      {text && (byAi || credit) && " · "}
      {byAi && (credit ? "Ảnh minh hoạ do AI vẽ lại từ " : "Ảnh minh hoạ do AI tạo.")}
      {credit && (
        <>
          {byAi ? "ảnh của " : "Ảnh: "}
          <a href={credit.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {credit.name}
          </a>
        </>
      )}
    </figcaption>
  );
}
