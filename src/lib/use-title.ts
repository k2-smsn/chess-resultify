import { useEffect } from "react";

export const SITE_TITLE = "Resultify: chess results you can read in two minutes";

// Sets the browser tab title while the page is shown.
export function useTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
