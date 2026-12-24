import type { FormEvent } from "react";
import { SearchIcon } from "./icons";

type Props = { label: string; placeholder: string; defaultValue?: string; onSearch(value: string): void; className?: string };

export function SearchField({ label, placeholder, defaultValue, onSearch, className = "" }: Props) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("q") as HTMLInputElement;
    onSearch(input.value.trim());
    input.blur();
  };
  return (
    <form role="search" onSubmit={submit} className={`relative ${className}`}>
      <input key={defaultValue} name="q" type="search" defaultValue={defaultValue} maxLength={100} enterKeyHint="search" placeholder={placeholder} aria-label={label} className="h-11 w-full min-w-0 rounded-md border border-line bg-white pl-4 pr-12" />
      <button type="submit" aria-label="Tìm" className="absolute right-0 top-0 grid size-11 place-items-center text-forest">
        <SearchIcon className="size-5" />
      </button>
    </form>
  );
}
