import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PHOTO_PROVIDERS } from "../../../shared/constants";
import type { ArticlePhoto, ArticlePhotos, ArticlePhotoSlot, ImageCredit, PhotoSearch } from "../../../shared/contracts";
import type { AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { LoadError, Loading } from "../../shared/ui/Status";
import { shrinkImage, uploadFile } from "./images";

export const COVER_SLOT = "cover";
export type PickedImage = { src: string; credit: ImageCredit };
type Props = { api: AdminApi; slug: string; onPick(slot: ArticlePhotoSlot, image: PickedImage): void };

const creditOf = ({ author, provider, pageUrl }: ArticlePhoto): ImageCredit => ({ name: `${author.slice(0, 120)} / ${PHOTO_PROVIDERS[provider].name}`, url: pageUrl });
const link = "min-h-11 text-forest underline underline-offset-4";

/** Ảnh miễn phí cho từng vị trí trong bài, kèm nút thiết kế lại bằng AI. */
export function PhotosPanel(props: Props) {
  const { api, slug } = props;
  const query = useQuery({ queryKey: ["admin", "photos", slug], queryFn: () => api.articlePhotos(slug), staleTime: 0 });
  return (
    <details className="rounded-lg border border-line px-4 py-2 sm:px-5" open={Boolean(query.data?.slots.length) || undefined}>
      <summary className="min-h-11 cursor-pointer content-center font-bold">Ảnh miễn phí cho bài này</summary>
      {query.isPending ? <Loading /> : query.isError && !query.data ? <LoadError error={query.error} onRetry={query.refetch} /> : <Photos {...props} data={query.data} />}
    </details>
  );
}

function Photos({ api, slug, onPick, data }: Props & { data: ArticlePhotos }) {
  const queryClient = useQueryClient();
  const keep = (next: ArticlePhotos) => queryClient.setQueryData(["admin", "photos", slug], next);
  const search = useMutation({ mutationFn: (request: PhotoSearch) => api.searchPhotos(slug, request), onSuccess: keep });
  if (!data.ready) return <p className="pb-3">Chưa có khoá kho ảnh. Mở tab Kho ảnh ở trang quản trị để nhập khoá Pexels hoặc Pixabay.</p>;
  return (
    <div className="grid gap-6 pb-4">
      <div className="grid gap-3">
        <p className="text-muted">
          Ảnh từ{" "}
          {Object.values(PHOTO_PROVIDERS).map(({ name, url }, index) => (
            <span key={name}>
              {index > 0 && " và "}
              <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {name}
              </a>
            </span>
          ))}
          . {data.driveFolder ? `Bản gốc được lưu vào thư mục "${data.driveFolder}" trên Drive.` : "Chưa nối Google Drive nên bản gốc chưa được lưu."} Tránh ảnh có logo hoặc mặt người.
        </p>
        {!data.slots.length && (
          <button type="button" disabled={search.isPending} onClick={() => search.mutate({})} className={`${button.primary} justify-self-start`}>
            Tìm ảnh cho cả bài
          </button>
        )}
        {search.isPending && <p role="status">Đang tìm và lưu ảnh, có thể mất tới một phút.</p>}
        {search.data?.notice && <p role="status">{search.data.notice}</p>}
        {search.isError && (
          <p role="alert" className="text-danger">
            {search.error.message}
          </p>
        )}
      </div>
      {data.slots.map((slot) => (
        <section key={slot.key} aria-label={slot.label} className="grid gap-3 border-t border-line pt-5">
          <h3 className="text-lg font-bold">{slot.key === COVER_SLOT ? slot.label : `Mục: ${slot.label}`}</h3>
          {slot.photos.length ? (
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {slot.photos.map((photo) => (
                <Photo key={photo.id} api={api} photo={photo} cover={slot.key === COVER_SLOT} redrawSize={data.redrawSize} onChange={keep} onPick={(image) => onPick(slot, image)} />
              ))}
            </ul>
          ) : (
            <p>Chưa có ảnh phù hợp cho vị trí này. Hãy thử từ khoá khác.</p>
          )}
          <SearchAgain key={slot.query} slot={slot} busy={search.isPending} onSearch={(query) => search.mutate({ slot: slot.key, query })} />
        </section>
      ))}
      {data.slots.length > 0 && (
        <button type="button" disabled={search.isPending} onClick={() => search.mutate({})} className={`${link} justify-self-start`}>
          Tìm lại cho cả bài
        </button>
      )}
    </div>
  );
}

function SearchAgain({ slot, busy, onSearch }: { slot: ArticlePhotoSlot; busy: boolean; onSearch(query: string): void }) {
  const [query, setQuery] = useState(slot.query);
  const id = `photo-query-${slot.key}`;
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label htmlFor={id} className="mb-1 block">
          Từ khoá (tiếng Anh cho nhiều ảnh hơn)
        </label>
        <input
          id={id}
          value={query}
          maxLength={100}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (query.trim() && !busy) onSearch(query.trim());
          }}
          className="h-12 w-full rounded-md border border-line bg-white px-4"
        />
      </div>
      <button type="button" disabled={busy || !query.trim()} onClick={() => onSearch(query.trim())} className={button.outline}>
        Tìm ảnh khác
      </button>
    </div>
  );
}

type PhotoProps = { api: AdminApi; photo: ArticlePhoto; cover: boolean; redrawSize: number; onChange(photos: ArticlePhotos): void; onPick(image: PickedImage): void };

function Photo({ api, photo, cover, redrawSize, onChange, onPick }: PhotoProps) {
  const credit = creditOf(photo);
  const [placed, setPlaced] = useState("");
  const place = (src: string) => {
    setPlaced(src === photo.redesign ? "ai" : "original");
    onPick({ src, credit });
  };
  const use = useMutation({ mutationFn: async () => uploadFile(api, await api.photoFile(photo.id), cover ? "cover" : "inline"), onSuccess: place });
  const redesign = useMutation({ mutationFn: async () => api.redesignPhoto(photo.id, await shrinkImage(await api.photoFile(photo.id), redrawSize)), onSuccess: onChange });
  const error = use.error ?? redesign.error;
  const image = "aspect-[3/2] w-full rounded-md bg-mist object-cover";
  return (
    <li className="grid content-start gap-1">
      <img src={photo.preview} alt={`Ảnh của ${credit.name}`} className={image} />
      <p className="truncate text-sm text-muted">
        <a href={photo.pageUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          {credit.name}
        </a>
        {photo.inDrive && " · đã lưu Drive"}
      </p>
      <button type="button" disabled={use.isPending} onClick={() => use.mutate()} className={`${button.outline} w-full`}>
        {use.isPending ? "Đang lấy ảnh" : placed === "original" ? "Đã đặt vào bài" : "Dùng ảnh gốc"}
      </button>
      {photo.redesign && (
        <div className="mt-3 grid gap-1">
          <img src={photo.redesign} alt="Bản do AI thiết kế lại" className={image} />
          <p className="text-sm text-muted">Bản AI thiết kế lại</p>
          <button type="button" onClick={() => place(photo.redesign!)} className={`${button.outline} w-full`}>
            {placed === "ai" ? "Đã đặt vào bài" : "Dùng bản AI"}
          </button>
        </div>
      )}
      {redrawSize > 0 && (
        <button type="button" disabled={redesign.isPending} onClick={() => redesign.mutate()} className={`${link} font-bold`}>
          {redesign.isPending ? "AI đang vẽ" : photo.redesign ? "Thiết kế lại lần nữa" : "Thiết kế lại bằng AI"}
        </button>
      )}
      {error && (
        <p role="alert" className="text-danger">
          {error.message}
        </p>
      )}
    </li>
  );
}
