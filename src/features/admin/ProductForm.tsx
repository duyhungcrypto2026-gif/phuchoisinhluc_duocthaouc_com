import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import type { Product, ProductInput } from "../../../shared/contracts";
import { MEDICAL_CLAIMS } from "../../../shared/product-claims";
import { plainText } from "../../../shared/rich-text";
import { SHOP_ENABLED } from "../../../shared/site";
import { RequestError, type AdminApi } from "../../shared/api";
import { button } from "../../shared/ui/button";
import { Field } from "../../shared/ui/Field";
import { ProductImage } from "../../shared/ui/ProductImage";
import { ImageAdder } from "./ImageAdder";
import { LazyEditor } from "./LazyEditor";
import { TextArea } from "./TextArea";
import { Toggle } from "./Toggle";
import { DISCARD_QUESTION, useUnsavedWarning } from "./useUnsavedWarning";

const MAX_IMAGES = 10;
const EMPTY: ProductInput = { name: "", categorySlug: null, tagSlugs: [], images: [], summary: "", description: "", price: 0, active: true, featured: false };

/** onClose nhận câu báo kết quả khi đã lưu hoặc xoá. */
export function ProductForm({ api, product, onClose }: { api: AdminApi; product?: Product; onClose(result?: string): void }) {
  const queryClient = useQueryClient();
  const options = useQuery({ queryKey: ["admin", "product-options"], queryFn: api.productOptions });
  const [draft, setDraft] = useState<ProductInput>(() => {
    if (!product) return EMPTY;
    const { name, categorySlug, tagSlugs, images, summary, description, price, active, featured } = product;
    return { name, categorySlug, tagSlugs, images, summary, description, price, active, featured };
  });
  const [changed, setChanged] = useState(false);
  const [uploading, setUploading] = useState(false);
  const change = (patch: Partial<ProductInput>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setChanged(true);
  };
  useUnsavedWarning(changed);

  const save = useMutation({
    mutationFn: () => (product ? api.replaceProduct(product.slug, draft) : api.addProduct(draft)),
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries();
      onClose(saved.active ? `Đã lưu "${saved.name}". Sản phẩm đang hiện trên trang.` : `Đã lưu "${saved.name}". Sản phẩm đang ẩn với khách.`);
    },
  });
  const remove = useMutation({
    mutationFn: () => api.removeProduct(product!.slug),
    onSuccess: () => {
      onClose(`Đã xoá "${product!.name}".`);
      void queryClient.invalidateQueries();
    },
  });
  const busy = save.isPending || remove.isPending || uploading;
  const error = save.error ?? remove.error;
  const fields = error instanceof RequestError ? error.fields : {};
  const claim = MEDICAL_CLAIMS.exec(`${draft.name}\n${draft.summary}\n${plainText(draft.description)}`)?.[0];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };
  return (
    <form onSubmit={submit} noValidate className="mx-auto mt-3 grid max-w-3xl grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <button type="button" onClick={() => (!changed || window.confirm(DISCARD_QUESTION)) && onClose()} className="min-h-11 text-forest underline underline-offset-4">
          Quay lại danh sách
        </button>
        {product?.active && (
          <a href={`/san-pham/${product.slug}`} target="_blank" rel="noopener" className="flex min-h-11 items-center text-forest underline underline-offset-4">
            Xem trên trang
          </a>
        )}
      </div>
      <h2 className="text-2xl">{product ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2>

      <Field name="name" label="Tên sản phẩm" maxLength={200} value={draft.name} onChange={(event) => change({ name: event.target.value })} error={fields.name} />
      <div>
        <label htmlFor="category" className="mb-1 block font-bold">
          Danh mục
        </label>
        <select id="category" value={draft.categorySlug ?? ""} onChange={(event) => change({ categorySlug: event.target.value || null })} className="h-12 w-full rounded-md border border-line bg-white px-3">
          <option value="">Chưa xếp danh mục</option>
          {options.data?.categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        {fields.categorySlug && <p className="mt-1 text-danger">{fields.categorySlug}</p>}
      </div>
      <Gallery api={api} images={draft.images} error={fields.images} onChange={(images) => change({ images })} />
      <TextArea name="summary" label="Tóm tắt" hint="Hai đến ba câu, hiện ngay dưới tên sản phẩm." rows={4} maxLength={600} value={draft.summary} onChange={(event) => change({ summary: event.target.value })} error={fields.summary} />
      <LazyEditor id="description" label="Mô tả chi tiết" api={api} value={draft.description} error={fields.description} onChange={(description) => change({ description })} onBusy={setUploading} />
      {claim && (
        <p role="status" className="rounded-md bg-mist px-4 py-3">
          Có chữ "{claim}". Thực phẩm không được quảng cáo công dụng với bệnh. Hãy đọc lại câu này trước khi lưu.
        </p>
      )}
      {SHOP_ENABLED && <Field name="price" label="Giá (đồng)" type="number" inputMode="numeric" min={0} step={1} value={draft.price} onChange={(event) => change({ price: Number(event.target.value) })} error={fields.price} />}
      {options.data && options.data.tags.length > 0 && (
        <fieldset>
          <legend className="mb-1 font-bold">Nhãn</legend>
          <div className="flex flex-wrap gap-x-6">
            {options.data.tags.map((tag) => (
              <Toggle key={tag.slug} label={tag.name} checked={draft.tagSlugs.includes(tag.slug)} onChange={(on) => change({ tagSlugs: on ? [...draft.tagSlugs, tag.slug] : draft.tagSlugs.filter((slug) => slug !== tag.slug) })} />
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-1 font-bold">Hiển thị</legend>
        <div className="flex flex-wrap gap-x-6">
          <Toggle label="Hiện cho khách xem" checked={draft.active} onChange={(active) => change({ active })} />
          <Toggle label="Nổi bật ở trang chủ" checked={draft.featured} onChange={(featured) => change({ featured })} />
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="text-danger">
          {error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3 border-t border-line pt-5">
        <button type="submit" disabled={busy} className={button.primary}>
          {product ? "Lưu thay đổi" : "Thêm sản phẩm"}
        </button>
        {product && (
          <button type="button" disabled={busy} onClick={() => window.confirm(`Xoá "${product.name}"? Không thể khôi phục. Nếu chỉ muốn tạm ngưng, hãy bỏ chọn Hiện cho khách xem.`) && remove.mutate()} className="min-h-12 px-3 text-danger underline underline-offset-4">
            Xoá sản phẩm
          </button>
        )}
      </div>
    </form>
  );
}

function Gallery({ api, images, error, onChange }: { api: AdminApi; images: string[]; error?: string; onChange(images: string[]): void }) {
  const moveFirst = (image: string) => onChange([image, ...images.filter((item) => item !== image)]);
  return (
    <fieldset>
      <legend className="mb-1 font-bold">Ảnh sản phẩm</legend>
      <p className="mb-3 text-muted">Ảnh đầu tiên là ảnh đại diện. Ảnh được đặt trên nền trắng vuông, không bị cắt. Chỉ dùng ảnh của bạn hoặc ảnh đã được phép.</p>
      {images.length > 0 && (
        <ul className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {images.map((image, index) => (
            <li key={image}>
              <ProductImage src={image} alt={`Ảnh ${index + 1}`} sizes="10rem" className="rounded-md border border-line" />
              <div className="flex flex-wrap justify-between gap-x-3">
                {index === 0 ? (
                  <span className="flex min-h-11 items-center font-bold">Đại diện</span>
                ) : (
                  <button type="button" onClick={() => moveFirst(image)} className="min-h-11 text-forest underline underline-offset-4">
                    Lên đầu
                  </button>
                )}
                <button type="button" aria-label={`Bỏ ảnh ${index + 1}`} onClick={() => onChange(images.filter((item) => item !== image))} className="min-h-11 text-danger underline underline-offset-4">
                  Bỏ
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {images.length < MAX_IMAGES ? <ImageAdder id="product-image-link" api={api} shape="product" multiple onAdd={(added) => onChange([...images, ...added].slice(0, MAX_IMAGES))} /> : <p>Đã đủ {MAX_IMAGES} ảnh.</p>}
      {error && <p className="mt-1 text-danger">{error}</p>}
    </fieldset>
  );
}
