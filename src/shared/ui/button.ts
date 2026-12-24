const base = "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 font-bold transition-colors disabled:opacity-50";

export const button = {
  primary: `${base} bg-forest text-white hover:bg-ink`,
  accent: `${base} bg-accent text-ink hover:bg-[#ffb84d]`,
  outline: `${base} border border-forest text-forest hover:bg-mist`,
};
