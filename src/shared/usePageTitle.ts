import { useEffect } from "react";
import { site } from "../../shared/site";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${site.name}` : site.title;
  }, [title]);
}
