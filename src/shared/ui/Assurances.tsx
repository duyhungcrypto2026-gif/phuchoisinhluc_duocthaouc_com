import { site } from "../../../shared/site";
import { CheckIcon } from "./icons";

export function Assurances({ className = "" }: { className?: string }) {
  return (
    <ul className={className}>
      {site.assurances.map((text) => (
        <li key={text} className="flex items-start gap-2">
          <CheckIcon className="mt-0.5 size-5 shrink-0 text-forest" />
          {text}
        </li>
      ))}
    </ul>
  );
}
