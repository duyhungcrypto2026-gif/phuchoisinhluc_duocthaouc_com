import { useMutation } from "@tanstack/react-query";
import { useState, type ChangeEvent } from "react";
import type { AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { uploadFile, uploadFromLink, type ImageShape } from "./images";

type Props = { id: string; api: AdminApi; shape: ImageShape; multiple?: boolean; onAdd(images: string[]): void };

/** Thêm ảnh từ máy, hoặc từ một link trên mạng và Google Drive. */
export function ImageAdder({ id, api, shape, multiple, onAdd }: Props) {
  const [link, setLink] = useState("");
  const upload = useMutation({
    mutationFn: async (source: File[] | string) => {
      if (typeof source === "string") return [await uploadFromLink(api, source, shape)];
      const images: string[] = [];
      for (const file of source) images.push(await uploadFile(api, file, shape));
      return images;
    },
    onSuccess: (images) => {
      setLink("");
      onAdd(images);
    },
  });
  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    if (files.length) upload.mutate(files);
  };
  const addLink = () => link.trim() && upload.mutate(link.trim());
  return (
    <div className="grid gap-3">
      <label className={`${button.outline} cursor-pointer justify-self-start focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest`}>
        {upload.isPending ? "Đang tải ảnh" : multiple ? "Chọn ảnh từ máy (nhiều ảnh)" : "Chọn ảnh từ máy"}
        <input type="file" accept="image/*" multiple={multiple} disabled={upload.isPending} onChange={choose} className="sr-only" />
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={id} className="mb-1 block">
            Hoặc dán link ảnh trên mạng, link chia sẻ Google Drive
          </label>
          <input
            id={id}
            inputMode="url"
            value={link}
            placeholder="https://"
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              addLink();
            }}
            className="h-12 w-full rounded-md border border-line bg-white px-4"
          />
        </div>
        <button type="button" disabled={upload.isPending || !link.trim()} onClick={addLink} className={button.outline}>
          Lấy ảnh
        </button>
      </div>
      {upload.isError && (
        <p role="alert" className="text-danger">
          {upload.error.message}
        </p>
      )}
    </div>
  );
}
