import { useCallback } from 'react';
import { resolveBaseUrl, useFireProvider } from './context';
import type { IdentifyTraits, TrackPayload } from './types';

export function useTrack() {
  const provider = useFireProvider();

  return useCallback(
    async (eventName: string, payload: TrackPayload = {}) => {
      if (!provider) return false;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), provider.timeoutMs);

      try {
        const response = await fetch(`${resolveBaseUrl(provider.host)}/events/track`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${provider.publishableKey}`,
          },
          body: JSON.stringify({
            eventName,
            customerExternalId: payload.user?.id || provider.baseContext.user?.id,
            properties: {
              ...(provider.baseContext.traits || {}),
              ...(payload.properties || {}),
              companyId: payload.company?.id || provider.baseContext.company?.id,
            },
          }),
          signal: controller.signal,
        });

        return response.ok;
      } catch {
        return false;
      } finally {
        clearTimeout(timer);
      }
    },
    [provider]
  );
}

export function useIdentify() {
  const provider = useFireProvider();

  return useCallback(
    async (externalId: string, traits: IdentifyTraits = {}) => {
      if (!provider) return false;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), provider.timeoutMs);

      try {
        const response = await fetch(`${resolveBaseUrl(provider.host)}/customers/identify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${provider.publishableKey}`,
          },
          body: JSON.stringify({
            externalId,
            traits,
            email: typeof traits.email === 'string' ? traits.email : undefined,
            name: typeof traits.name === 'string' ? traits.name : undefined,
          }),
          signal: controller.signal,
        });

        return response.ok;
      } catch {
        return false;
      } finally {
        clearTimeout(timer);
      }
    },
    [provider]
  );
}
