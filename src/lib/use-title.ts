import { useEffect } from "react";

// Sets the browser tab title while the page is shown.
export function useTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
