import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

type RevealProps = { children: ReactNode; className?: string };

// Une section dont les animations attendent qu'elle entre à l'écran ([data-reveal] dans index.css)
export function Reveal({ children, className = '' }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const show = () => {
      el.dataset.inview = '';
    };
    if (typeof IntersectionObserver === 'undefined') {
      show();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show();
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -15% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} data-reveal="" className={className}>
      {children}
    </section>
  );
}
