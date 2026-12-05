import { useEffect } from 'react';

const SITE = 'Havenly';

/** Sets document.title; page components call it with their own name. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title
      ? `${title} | ${SITE}`
      : `${SITE} | Smart home security, installed in minutes`;
  }, [title]);
}
