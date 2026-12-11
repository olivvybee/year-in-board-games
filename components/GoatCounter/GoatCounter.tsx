'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import Script from 'next/script';
import { useEffect } from 'react';

export const GoatCounter = () => {
  const pathname = usePathname();
  const params = useSearchParams();

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const counter = (window as any).goatcounter;

    const paramsWithoutUsername = new URLSearchParams(params);
    paramsWithoutUsername.delete('username');

    if (counter) {
      counter.count({
        path: `${pathname}?${paramsWithoutUsername.toString()}`,
      });
    }
  }, [pathname, params]);

  return (
    <Script
      data-goatcounter="https://year-in-board-games.goatcounter.com/count"
      src="//gc.zgo.at/count.js"
      async={true}
    />
  );
};
