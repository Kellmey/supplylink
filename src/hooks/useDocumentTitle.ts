import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | SupplyLink` : 'SupplyLink | B-BBEE Supplier Marketplace';
  }, [title]);
}
