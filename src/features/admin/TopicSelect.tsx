import type { SelectHTMLAttributes } from "react";
import { ARTICLE_TOPICS } from "../../../shared/constants";

export function TopicSelect({ id, ...select }: { id: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-bold">
        Chủ đề
      </label>
      <select {...select} id={id} name={id} className="h-12 w-full rounded-md border border-line bg-white px-3">
        {Object.entries(ARTICLE_TOPICS).map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}
