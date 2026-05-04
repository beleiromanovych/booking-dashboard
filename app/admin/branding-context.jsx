'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { adminFetch } from '@/lib/auth';

const DEFAULT_NAME = 'The Strand Salon';

const BrandingContext = createContext({
  businessName: DEFAULT_NAME,
  settings: null,
  loading: true,
  refresh: async () => {},
});

export function BrandingProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const r = await adminFetch('/api/admin/settings');
      if (!r.ok) throw new Error('settings');
      const d = await r.json();
      setSettings(d.data || null);
    } catch {
      setSettings(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const businessName = settings?.business_name?.trim() || DEFAULT_NAME;

  const value = useMemo(
    () => ({ settings, businessName, loading, refresh }),
    [settings, businessName, loading, refresh]
  );

  return <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>;
}

export function useBranding() {
  return useContext(BrandingContext);
}
