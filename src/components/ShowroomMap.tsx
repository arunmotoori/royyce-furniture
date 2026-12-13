import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, RefreshCw } from 'lucide-react';
import { BusinessSettings } from '../types/royyce';
import { buildDirectionsUrl } from '../lib/whatsapp';

interface ResolvedLocation {
  lat: number;
  lng: number;
  displayName?: string;
  formattedAddress?: string;
  placeId?: string;
}

function ShowroomMapCanvas({ business }: { business: BusinessSettings }) {
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolved, setResolved] = useState<ResolvedLocation | null>(() =>
    typeof business.latitude === 'number' && typeof business.longitude === 'number'
      ? {
          lat: business.latitude,
          lng: business.longitude,
          displayName: business.businessName,
          formattedAddress: business.address,
          placeId: business.placeId,
        }
      : null
  );
  const [lookupError, setLookupError] = useState<string | null>(null);
  const lastQueryKeyRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  const hasSavedCoords =
    typeof business.latitude === 'number' && typeof business.longitude === 'number';
  const searchQuery =
    business.googleMapsQuery || `${business.businessName}, ${business.address}`;

  const resolvePlace = useCallback(
    async (force = false) => {
      if (hasSavedCoords) {
        setResolved({
          lat: business.latitude!,
          lng: business.longitude!,
          displayName: business.businessName,
          formattedAddress: business.address,
          placeId: business.placeId,
        });
        return;
      }

      if (!placesLib || !searchQuery) return;
      if (!force && lastQueryKeyRef.current === searchQuery) return;
      lastQueryKeyRef.current = searchQuery;
      const reqId = ++requestIdRef.current;

      setLookupError(null);
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: searchQuery,
          fields: ['location', 'displayName', 'formattedAddress', 'id'],
          maxResultCount: 1,
        });
        if (reqId !== requestIdRef.current) return;

        const match = places?.[0];
        if (match?.location) {
          setResolved({
            lat: match.location.lat(),
            lng: match.location.lng(),
            displayName: match.displayName ?? business.businessName,
            formattedAddress: match.formattedAddress ?? business.address,
            placeId: match.id ?? undefined,
          });
        } else {
          setLookupError('Showroom coordinates could not be verified automatically for this query.');
        }
      } catch (err: unknown) {
        if (reqId !== requestIdRef.current) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setLookupError('Unable to resolve map pin right now. You can open Google Maps directly below.');
      }
    },
    [
      hasSavedCoords,
      business.latitude,
      business.longitude,
      business.businessName,
      business.address,
      business.placeId,
      placesLib,
      searchQuery,
    ]
  );

  useEffect(() => {
    void resolvePlace(false);
  }, [resolvePlace]);

  const directionsHref = buildDirectionsUrl(
    searchQuery,
    resolved?.lat,
    resolved?.lng,
    resolved?.placeId ?? business.placeId
  );

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[440px] w-full bg-[#151719] border border-[#B89B54]/25 flex flex-col items-center justify-center p-8 text-center">
        <MapPin className="w-8 h-8 text-[#D6BD7C] mb-3" />
        <h3 className="font-display text-xl text-white mb-2">{business.businessName}</h3>
        <p className="text-sm text-[#F2EEE5]/75 max-w-md mb-6">{business.address}</p>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] transition-colors"
        >
          Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  if (!resolved) {
    return (
      <div className="h-[440px] w-full bg-[#151719] border border-[#B89B54]/25 flex flex-col items-center justify-center p-8 text-center">
        <MapPin className="w-8 h-8 text-[#D6BD7C] mb-3" />
        <h3 className="font-display text-xl text-white mb-2">{business.businessName}</h3>
        <p className="text-sm text-[#F2EEE5]/75 max-w-md mb-5">
          {lookupError || 'Locating showroom on Google Maps...'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {lookupError && (
            <button
              type="button"
              onClick={() => void resolvePlace(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#B89B54]/40 text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:border-[#D6BD7C] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Map Lookup
            </button>
          )}
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] transition-colors"
          >
            Get Directions <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[440px] w-full border border-[#B89B54]/25 overflow-hidden bg-[#151719]">
      <Map
        defaultCenter={{ lat: resolved.lat, lng: resolved.lng }}
        defaultZoom={16}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker
          ref={markerRef}
          position={{ lat: resolved.lat, lng: resolved.lng }}
          title={business.businessName}
          onClick={() => setInfoOpen(true)}
        >
          <Pin background="#B89B54" borderColor="#101113" glyphColor="#101113" scale={1.15} />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)} maxWidth={260}>
            <div className="p-1 text-[#151719]">
              <p className="font-display font-semibold text-sm text-[#101113] mb-1">
                {resolved.displayName || business.businessName}
              </p>
              <p className="text-xs text-[#383A3D] leading-relaxed mb-2">
                {resolved.formattedAddress || business.address}
              </p>
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C7032] hover:underline"
              >
                Directions on Google Maps <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </InfoWindow>
        )}
      </Map>
    </div>
  );
}

export function ShowroomMap({ business }: { business: BusinessSettings }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const directionsHref = buildDirectionsUrl(
    business.googleMapsQuery || `${business.businessName}, ${business.address}`,
    business.latitude,
    business.longitude,
    business.placeId
  );

  if (!apiKey) {
    return (
      <div className="h-[440px] w-full bg-[#151719] border border-[#B89B54]/25 flex flex-col items-center justify-center p-8 text-center">
        <MapPin className="w-8 h-8 text-[#D6BD7C] mb-3" />
        <h3 className="font-display text-xl text-white mb-2">{business.businessName}</h3>
        <p className="text-sm text-[#F2EEE5]/75 max-w-md mb-6">{business.address}</p>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] transition-colors"
        >
          Get Directions on Google Maps <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['places', 'marker']} language="en" region="IN">
      <ShowroomMapCanvas business={business} />
    </APIProvider>
  );
}
