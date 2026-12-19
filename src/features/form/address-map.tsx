'use client';

import { Button, SearchInput } from '@/shared/ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';

const DEFAULT_POSITION: [number, number] = [55.7558, 37.6173];
const DEFAULT_ZOOM = 13;
const REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse';
const SEARCH_URL = 'https://nominatim.openstreetmap.org/search';

type AddressCoordinates = {
  latitude: number;
  longitude: number;
};

type AddressMapProps = {
  value: string;
  onChange: (value: string, coordinates?: AddressCoordinates) => void;
  label: string;
};

type NominatimAddress = {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
  road?: string;
  pedestrian?: string;
  footway?: string;
  residential?: string;
  street?: string;
  house_number?: string;
};

type NominatimSearchResult = {
  address?: NominatimAddress;
  lat: string;
  lon: string;
};

type NominatimReverseResult = {
  address?: NominatimAddress;
};

const formatAddress = (address?: NominatimAddress): string | null => {
  if (!address) {
    return null;
  }

  const city = address.city ?? address.town ?? address.village ?? address.municipality ?? address.county;
  const street = address.road ?? address.pedestrian ?? address.footway ?? address.residential ?? address.street;
  const houseNumber = address.house_number;
  const parts = [city, street, houseNumber].filter(part => part?.trim());

  return parts.length > 0 ? parts.join(', ') : null;
};

const parseCoordinates = (value: string): [number, number] | null => {
  const match = value.trim().match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/);

  if (!match) {
    return null;
  }

  const lat = Number(match[1]);
  const lon = Number(match[2]);

  return Number.isFinite(lat) && Number.isFinite(lon) ? [lat, lon] : null;
};

const fetchShortAddress = async (lat: number, lon: number, signal?: AbortSignal): Promise<string | null> => {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    format: 'jsonv2',
    addressdetails: '1',
    'accept-language': 'ru',
  });
  const response = await fetch(`${REVERSE_URL}?${params.toString()}`, { signal });

  if (!response.ok) {
    return null;
  }

  const result = (await response.json()) as NominatimReverseResult;

  return formatAddress(result.address);
};

const MapClickHandler = ({ onPick }: { onPick: (lat: number, lon: number) => void }) => {
  useMapEvents({
    click: event => onPick(event.latlng.lat, event.latlng.lng),
  });

  return null;
};

const MapRecenter = ({ lat, lon }: { lat: number; lon: number }) => {
  const map = useMap();

  useEffect(() => {
    map.setView([lat, lon], DEFAULT_ZOOM);
  }, [map, lat, lon]);

  return null;
};

export const AddressMap = ({ value, onChange, label }: AddressMapProps) => {
  const [position, setPosition] = useState<[number, number]>(DEFAULT_POSITION);
  const [draft, setDraft] = useState(value);
  const [isBusy, setIsBusy] = useState(false);
  const [status, setStatus] = useState('');
  const lastSyncedValueRef = useRef(value);
  const reverseRequestRef = useRef(0);

  const markerIcon = useMemo(
    () =>
      L.divIcon({
        className: 'address-map-marker',
        html: '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 24 24" fill="#ef4444" stroke="white" stroke-width="1.5"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5" fill="white" stroke="none"/></svg>',
        iconSize: [28, 36],
        iconAnchor: [14, 36],
      }),
    [],
  );

  const applyAddress = useCallback(
    (address: string, coordinates?: AddressCoordinates) => {
      lastSyncedValueRef.current = address;
      setDraft(address);
      onChange(address, coordinates);
    },
    [onChange],
  );

  useEffect(() => {
    if (value === lastSyncedValueRef.current) {
      return;
    }

    lastSyncedValueRef.current = value;

    const controller = new AbortController();

    queueMicrotask(() => {
      if (controller.signal.aborted) {
        return;
      }

      setDraft(value);
      setStatus('');

      const coordinates = parseCoordinates(value);

      if (coordinates) {
        setPosition(coordinates);

        void (async () => {
          try {
            const shortAddress = await fetchShortAddress(coordinates[0], coordinates[1], controller.signal);

            if (shortAddress) {
              applyAddress(shortAddress, { latitude: coordinates[0], longitude: coordinates[1] });
            }
          } catch {
            return;
          }
        })();

        return;
      }

      if (!value.trim()) {
        setPosition(DEFAULT_POSITION);
        return;
      }

      const params = new URLSearchParams({
        q: value,
        format: 'jsonv2',
        addressdetails: '1',
        limit: '1',
        'accept-language': 'ru',
      });

      void (async () => {
        try {
          const response = await fetch(`${SEARCH_URL}?${params.toString()}`, { signal: controller.signal });

          if (!response.ok) {
            return;
          }

          const [result] = (await response.json()) as NominatimSearchResult[];

          if (!result) {
            return;
          }

          const lat = Number(result.lat);
          const lon = Number(result.lon);
          setPosition([lat, lon]);

          const shortAddress = formatAddress(result.address) ?? (await fetchShortAddress(lat, lon, controller.signal));

          if (shortAddress) {
            applyAddress(shortAddress, { latitude: lat, longitude: lon });
          }
        } catch {
          return;
        }
      })();
    });

    return () => controller.abort();
  }, [value, applyAddress]);

  const pickPoint = async (lat: number, lon: number) => {
    const requestId = ++reverseRequestRef.current;
    const fallback = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;

    setPosition([lat, lon]);
    applyAddress(fallback, { latitude: lat, longitude: lon });
    setStatus('');
    setIsBusy(true);

    try {
      const shortAddress = await fetchShortAddress(lat, lon);

      if (requestId !== reverseRequestRef.current) {
        return;
      }

      if (shortAddress) {
        applyAddress(shortAddress, { latitude: lat, longitude: lon });
      } else {
        setStatus('Не удалось определить адрес, оставлены координаты точки');
      }
    } catch {
      if (requestId === reverseRequestRef.current) {
        setStatus('Не удалось определить адрес, оставлены координаты точки');
      }
    } finally {
      if (requestId === reverseRequestRef.current) {
        setIsBusy(false);
      }
    }
  };

  const searchAddress = async () => {
    const query = draft.trim();

    if (!query || isBusy) {
      return;
    }

    setIsBusy(true);
    setStatus('');

    try {
      const params = new URLSearchParams({
        q: query,
        format: 'jsonv2',
        addressdetails: '1',
        limit: '1',
        'accept-language': 'ru',
      });
      const response = await fetch(`${SEARCH_URL}?${params.toString()}`);

      if (!response.ok) {
        setStatus('Не удалось найти адрес');
        return;
      }

      const [result] = (await response.json()) as NominatimSearchResult[];

      if (!result) {
        setStatus('Адрес не найден');
        return;
      }

      const lat = Number(result.lat);
      const lon = Number(result.lon);
      setPosition([lat, lon]);

      const shortAddress = formatAddress(result.address) ?? (await fetchShortAddress(lat, lon));

      applyAddress(shortAddress ?? `${lat.toFixed(6)}, ${lon.toFixed(6)}`, { latitude: lat, longitude: lon });
    } catch {
      setStatus('Не удалось найти адрес');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex gap-2'>
        <SearchInput
          className='flex-1'
          value={draft}
          onChange={event => setDraft(event.target.value)}
          placeholder='Поиск адреса'
          aria-label={`Поиск ${label} на карте`}
        />
        <Button type='button' onClick={() => void searchAddress()} disabled={isBusy || !draft.trim()}>
          Найти
        </Button>
      </div>
      <MapContainer
        center={position}
        zoom={DEFAULT_ZOOM}
        className='z-0 h-56 w-full overflow-hidden rounded-lg border sm:h-64'
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        <Marker position={position} icon={markerIcon} />
        <MapClickHandler onPick={(lat, lon) => void pickPoint(lat, lon)} />
        <MapRecenter lat={position[0]} lon={position[1]} />
      </MapContainer>
      <p className='text-xs text-muted-foreground'>
        Нажмите на карту, чтобы выбрать точку. Адрес определится автоматически.
      </p>
      {status && <p className='text-xs text-destructive'>{status}</p>}
    </div>
  );
};
