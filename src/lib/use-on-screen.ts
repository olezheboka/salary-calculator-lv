import { useEffect, useState, type RefObject } from 'react';

// Tells whether the element is inside the viewport. Assumes it is until the browser says otherwise.
export const useOnScreen = (ref: RefObject<Element | null>) => {
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (entry) setOnScreen(entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return onScreen;
};
