import React, { useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMapsLibrary,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Search,
  MapPin,
  Download,
  ExternalLink,
  Loader2,
  AlertCircle,
  Map as MapIcon,
  Phone,
  Star,
  MessageCircle,
  Instagram,
  ShieldCheck,
} from 'lucide-react';
import type { LocalLead } from '../types/nexo';
import { getLeadChannels, isQualifiedLeadWithoutWebsite } from '../utils/nexoLogic';

interface GoogleMapsLeadsPanelProps {
  niche: string;
  country: string;
  state: string;
  city: string;
  neighborhood?: string;
  leads: LocalLead[];
  selectedLeadId: string | null;
  onLeadsChange: (leads: LocalLead[]) => void;
  onSelectLead: (lead: LocalLead) => void;
  onExportCsv: () => void;
  googleMapsUrl: string;
}

interface LeadChannels {
  hasWhatsApp: boolean;
  hasInstagram: boolean;
  whatsappUrl?: string;
  instagramUrl?: string;
}

const REGION_CODE_MAP: Record<string, string> = {
  Brasil: 'BR',
  Portugal: 'PT',
  'Estados Unidos': 'US',
};

const COUNTRY_PHONE_CC: Record<string, string> = {
  Brasil: '55',
  Portugal: '351',
  'Estados Unidos': '1',
};

type PlaceItem = {
  id?: string | null;
  displayName?: string | null;
  primaryTypeDisplayName?: string | null;
  formattedAddress?: string | null;
  nationalPhoneNumber?: string | null;
  internationalPhoneNumber?: string | null;
  websiteURI?: string | null;
  googleMapsURI?: string | null;
  rating?: number | null;
  userRatingCount?: number | null;
  businessStatus?: string | null;
  location?: { lat: () => number; lng: () => number } | null;
};

const PLACE_FIELDS = [
  'id',
  'displayName',
  'formattedAddress',
  'nationalPhoneNumber',
  'internationalPhoneNumber',
  'websiteURI',
  'googleMapsURI',
  'rating',
  'userRatingCount',
  'location',
  'primaryTypeDisplayName',
  'businessStatus',
];

function extractInstagramUrl(lead: LocalLead): string | undefined {
  const anyLead = lead as unknown as Record<string, unknown>;
  const direct =
    (typeof anyLead.instagramUrl === 'string' && anyLead.instagramUrl) ||
    (typeof anyLead.instagram === 'string' && anyLead.instagram) ||
    '';
  if (direct) {
    return direct.startsWith('http')
      ? direct
      : `https://instagram.com/${direct.replace(/^@/, '')}`;
  }
  const text = `${lead.name} ${lead.address} ${lead.website ?? ''}`;
  const match = text.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  return match ? `https://instagram.com/${match[1]}` : undefined;
}

function extractWhatsAppUrl(lead: LocalLead, country: string): string | undefined {
  const anyLead = lead as unknown as Record<string, unknown>;
  const direct =
    (typeof anyLead.whatsappUrl === 'string' && anyLead.whatsappUrl) ||
    (typeof anyLead.whatsapp === 'string' && anyLead.whatsapp) ||
    '';
  if (direct) return direct;

  const digits = (lead.phone ?? '').replace(/\D/g, '');
  if (digits.length < 10) return undefined;
  const cc = COUNTRY_PHONE_CC[country] ?? '55';
  const normalized = digits.startsWith(cc) ? digits : `${cc}${digits}`;
  return `https://wa.me/${normalized}`;
}

function resolveLeadChannels(lead: LocalLead, country: string): LeadChannels {
  const raw = getLeadChannels(lead) as unknown;
  const fallbackWa = extractWhatsAppUrl(lead, country);
  const fallbackIg = extractInstagramUrl(lead);

  if (Array.isArray(raw)) {
    const lower = raw.map((x) => String(x).toLowerCase());
    return {
      hasWhatsApp: lower.some((x) => x.includes('whatsapp')) || Boolean(fallbackWa),
      hasInstagram: lower.some((x) => x.includes('instagram')) || Boolean(fallbackIg),
      whatsappUrl: fallbackWa,
      instagramUrl: fallbackIg,
    };
  }

  const obj = (raw ?? {}) as Partial<LeadChannels>;
  const whatsappUrl = obj.whatsappUrl ?? fallbackWa;
  const instagramUrl = obj.instagramUrl ?? fallbackIg;

  return {
    hasWhatsApp: Boolean(obj.hasWhatsApp ?? whatsappUrl),
    hasInstagram: Boolean(obj.hasInstagram ?? instagramUrl),
    whatsappUrl,
    instagramUrl,
  };
}

function mapPlaceToLead(place: PlaceItem, fallbackNiche: string): LocalLead {
  const lat = typeof place.location?.lat === 'function' ? place.location.lat() : undefined;
  const lng = typeof place.location?.lng === 'function' ? place.location.lng() : undefined;

  return {
    id: place.id ?? `gmaps-${Math.random().toString(36).slice(2, 10)}`,
    name: place.displayName ?? 'Empresa sem nome',
    category: place.primaryTypeDisplayName ?? fallbackNiche,
    address: place.formattedAddress ?? '',
    phone: place.nationalPhoneNumber || place.internationalPhoneNumber || '',
    website: place.websiteURI ?? '',
    rating: typeof place.rating === 'number' ? place.rating.toFixed(1) : '—',
    userRatingCount:
      typeof place.userRatingCount === 'number' ? place.userRatingCount : undefined,
    googleMapsUri: place.googleMapsURI ?? undefined,
    lat,
    lng,
    businessStatus: place.businessStatus ?? undefined,
  };
}

const MapBoundsFitter: React.FC<{ leads: LocalLead[] }> = ({ leads }) => {
  const map = useMap();
  const coreLib = useMapsLibrary('core');

  useEffect(() => {
    if (!map || !coreLib?.LatLngBounds) return;
    const withCoords = leads.filter(
      (l): l is LocalLead & { lat: number; lng: number } =>
        typeof l.lat === 'number' && typeof l.lng === 'number',
    );
    if (withCoords.length === 0) return;

    if (withCoords.length === 1) {
      map.setCenter({ lat: withCoords[0].lat, lng: withCoords[0].lng });
      map.setZoom(15);
      return;
    }

    const bounds = new coreLib.LatLngBounds();
    withCoords.forEach((l) => bounds.extend({ lat: l.lat, lng: l.lng }));
    map.fitBounds(bounds, 48);
  }, [map, coreLib, leads]);

  return null;
};

interface InnerSearchProps extends GoogleMapsLeadsPanelProps {
  regionCode: string;
}

const InnerPlacesSearch: React.FC<InnerSearchProps> = ({
  niche,
  country,
  state,
  city,
  neighborhood = '',
  leads,
  selectedLeadId,
  regionCode,
  onLeadsChange,
  onSelectLead,
  onExportCsv,
  googleMapsUrl,
}) => {
  const placesLib = useMapsLibrary('places');
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [totalScanned, setTotalScanned] = useState(0);
  const [showMap, setShowMap] = useState(false);
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null);

  const qualifiedLeads = useMemo(
    () => leads.filter((l) => isQualifiedLeadWithoutWebsite(l)),
    [leads],
  );

  const discardedCount = Math.max(0, totalScanned - qualifiedLeads.length);

  const activeLead = useMemo(
    () => qualifiedLeads.find((l) => l.id === activeMarkerId) ?? null,
    [qualifiedLeads, activeMarkerId],
  );

  const defaultCenter = useMemo(() => {
    const first = qualifiedLeads.find(
      (l): l is LocalLead & { lat: number; lng: number } =>
        typeof l.lat === 'number' && typeof l.lng === 'number',
    );
    return first ? { lat: first.lat, lng: first.lng } : { lat: -23.304452, lng: -51.169582 };
  }, [qualifiedLeads]);

  const locationLabel = useMemo(
    () => [neighborhood.trim(), city.trim(), state.trim()].filter(Boolean).join(', '),
    [neighborhood, city, state],
  );

  const handleRealSearch = async () => {
    setErrorMsg('');
    if (!placesLib?.Place) {
      setErrorMsg('Carregando serviço do Google Maps Places. Aguarde um instante e tente novamente.');
      return;
    }

    const queryParts = [
      niche.trim(),
      neighborhood.trim(),
      city.trim(),
      state.trim(),
      country.trim(),
    ].filter(Boolean);
    const primaryQuery = queryParts.join(' ');
    if (!primaryQuery) {
      setErrorMsg('Informe o nicho e a cidade para pesquisar empresas reais.');
      return;
    }

    setSearching(true);
    setHasSearched(true);
    setActiveMarkerId(null);

    try {
      const seenIds = new Set<string>();
      const scannedLeads: LocalLead[] = [];
      const language = regionCode === 'US' ? 'en-US' : 'pt-BR';

      const appendPlaces = (places: unknown[] | undefined) => {
        for (const raw of (places ?? []) as PlaceItem[]) {
          const lead = mapPlaceToLead(raw, niche);
          if (seenIds.has(lead.id)) continue;
          seenIds.add(lead.id);
          scannedLeads.push(lead);
        }
      };

      const firstResult = await placesLib.Place.searchByText({
        textQuery: primaryQuery,
        fields: PLACE_FIELDS,
        maxResultCount: 20,
        language,
        region: regionCode,
      });
      appendPlaces(firstResult.places);

      let filtered = scannedLeads.filter((l) => isQualifiedLeadWithoutWebsite(l));

      if (filtered.length < 10) {
        const secondaryParts = [
          niche.trim(),
          'instagram',
          neighborhood.trim(),
          city.trim(),
          state.trim(),
        ].filter(Boolean);
        const secondaryQuery = secondaryParts.join(' ');

        const secondResult = await placesLib.Place.searchByText({
          textQuery: secondaryQuery,
          fields: PLACE_FIELDS,
          maxResultCount: 20,
          language,
          region: regionCode,
        });
        appendPlaces(secondResult.places);
        filtered = scannedLeads.filter((l) => isQualifiedLeadWithoutWebsite(l));
      }

      setTotalScanned(scannedLeads.length);
      onLeadsChange(filtered);
    } catch (err: unknown) {
      const msg = String(err ?? '');
      if (
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('OVER_QUERY_LIMIT') ||
        msg.includes('QuotaExceeded') ||
        msg.includes('429')
      ) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        setErrorMsg('Limite de cota do Google Maps atingido temporariamente.');
      } else if (
        msg.includes('REQUEST_DENIED') ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('RefererNotAllowed')
      ) {
        setErrorMsg(
          'Chave do Google Maps bloqueada ou sem Places API (New) ativa. Confira restrições de domínio/API no Google Cloud.',
        );
      } else {
        setErrorMsg(
          'Não foi possível buscar empresas reais no Google Maps agora. Verifique sua conexão e tente novamente.',
        );
      }
      setTotalScanned(0);
      onLeadsChange([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] px-3.5 py-2.5 text-[11px] text-emerald-200/90">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
        <span>
          Filtro automático ativo: exibindo{' '}
          <strong className="text-white">somente empresas sem site próprio</strong> e com{' '}
          <strong className="text-white">WhatsApp</strong> ou{' '}
          <strong className="text-white">Instagram</strong> verificado no Google Maps.
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={searching || !placesLib}
            onClick={() => void handleRealSearch()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 disabled:opacity-50 transition-colors"
          >
            {searching ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            {searching ? 'Filtrando no Google Maps...' : 'Buscar Empresas Reais'}
          </button>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.02] text-xs font-medium text-zinc-200 hover:bg-white/[0.06] transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" />
            Abrir no Google Maps
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>

          <button
            type="button"
            disabled={qualifiedLeads.length === 0}
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.02] text-xs font-medium text-zinc-200 hover:bg-white/[0.06] disabled:opacity-35 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>
        </div>

        {qualifiedLeads.length > 0 && (
          <button
            type="button"
            onClick={() => setShowMap((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
              showMap
                ? 'border-white/30 bg-white/[0.08] text-white'
                : 'border-white/[0.1] bg-[#050507] text-zinc-400 hover:text-white'
            }`}
          >
            <MapIcon className="w-3 h-3" />
            {showMap ? 'Ocultar mapa' : 'Ver no mapa'}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {showMap && qualifiedLeads.length > 0 && (
        <div className="h-72 w-full rounded-xl overflow-hidden border border-white/[0.1] bg-[#050507]">
          <GoogleMap
            defaultCenter={defaultCenter}
            defaultZoom={12}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            gestureHandling="greedy"
            colorScheme="DARK"
            disableDefaultUI={false}
          >
            <MapBoundsFitter leads={qualifiedLeads} />
            {qualifiedLeads.map((lead) =>
              typeof lead.lat === 'number' && typeof lead.lng === 'number' ? (
                <AdvancedMarker
                  key={lead.id}
                  position={{ lat: lead.lat, lng: lead.lng }}
                  onClick={() => {
                    setActiveMarkerId(lead.id);
                    onSelectLead(lead);
                  }}
                />
              ) : null,
            )}
            {activeLead &&
              typeof activeLead.lat === 'number' &&
              typeof activeLead.lng === 'number' && (
                <InfoWindow
                  position={{ lat: activeLead.lat, lng: activeLead.lng }}
                  onCloseClick={() => setActiveMarkerId(null)}
                >
                  <div className="text-zinc-950 p-1 max-w-[220px]">
                    <p className="font-bold text-xs">{activeLead.name}</p>
                    {activeLead.address && (
                      <p className="text-[11px] text-zinc-700 mt-0.5">{activeLead.address}</p>
                    )}
                    {activeLead.phone && (
                      <p className="text-[11px] text-zinc-700 mt-0.5">{activeLead.phone}</p>
                    )}
                  </div>
                </InfoWindow>
              )}
          </GoogleMap>
        </div>
      )}

      {qualifiedLeads.length > 0 ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 px-0.5">
            <span>
              <strong className="text-white tabular-nums">{qualifiedLeads.length}</strong> empresas
              sem site com WhatsApp/Instagram
              {totalScanned > qualifiedLeads.length && (
                <span className="text-zinc-500">
                  {' '}
                  ({discardedCount} filtradas de {totalScanned} analisadas no Google Maps)
                </span>
              )}
            </span>
            <span className="text-[10px] font-mono text-zinc-500">
              Clique em uma linha para preencher a Etapa 2
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/[0.09] bg-[#050507]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.03] text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  <th className="px-4 py-3">Empresa</th>
                  <th className="px-4 py-3">Contato</th>
                  <th className="px-4 py-3">Avaliação</th>
                  <th className="px-4 py-3 text-right">Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {qualifiedLeads.map((lead) => {
                  const selected = selectedLeadId === lead.id;
                  const channels = resolveLeadChannels(lead, country);
                  const mapsHref =
                    lead.googleMapsUri ||
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${lead.name} ${lead.address}`,
                    )}`;

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => onSelectLead(lead)}
                      className={`cursor-pointer transition-colors ${
                        selected ? 'bg-white/[0.09]' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <td className="px-4 py-3 align-top max-w-[260px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-white truncate">{lead.name}</span>
                          {selected && (
                            <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/25 text-[9px] font-mono text-white">
                              ATIVO
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/25 text-[9px] font-mono text-amber-300">
                            SEM SITE
                          </span>
                        </div>
                        {lead.address && (
                          <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 flex items-start gap-1">
                            <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-zinc-500" />
                            <span>{lead.address}</span>
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3 align-top whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-zinc-300">
                          <Phone className="w-3 h-3 text-zinc-500" />
                          <span>{lead.phone || 'Via Instagram'}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1 mt-1.5">
                          {channels.hasWhatsApp && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/25 text-[9px] font-mono text-emerald-300">
                              WHATSAPP
                            </span>
                          )}
                          {channels.hasInstagram && (
                            <span className="px-1.5 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-400/25 text-[9px] font-mono text-fuchsia-300">
                              INSTAGRAM
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3 align-top whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-zinc-200 tabular-nums">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          {lead.rating}
                          {typeof lead.userRatingCount === 'number' && (
                            <span className="text-zinc-500">({lead.userRatingCount})</span>
                          )}
                        </span>
                      </td>

                      <td
                        className="px-4 py-3 align-top whitespace-nowrap text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          {channels.whatsappUrl && (
                            <a
                              href={channels.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-400/25 bg-emerald-500/10 text-[11px] text-emerald-300 hover:bg-emerald-500/20"
                            >
                              <MessageCircle className="w-3 h-3" />
                              WhatsApp
                            </a>
                          )}
                          {channels.instagramUrl && (
                            <a
                              href={channels.instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-fuchsia-400/25 bg-fuchsia-500/10 text-[11px] text-fuchsia-300 hover:bg-fuchsia-500/20"
                            >
                              <Instagram className="w-3 h-3" />
                              Instagram
                            </a>
                          )}
                          <a
                            href={mapsHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/12 text-[11px] text-zinc-200 hover:bg-white/[0.07]"
                          >
                            Maps
                            <ExternalLink className="w-3 h-3 opacity-70" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-[10px] text-zinc-500 text-right">
            Dados reais fornecidos por Google Maps Platform (Places API).
          </p>
        </div>
      ) : hasSearched && !searching && !errorMsg ? (
        <div className="border border-dashed border-white/[0.12] rounded-xl p-8 text-center text-xs text-zinc-400 space-y-1.5">
          <p className="text-zinc-200 font-medium">
            Nenhuma empresa sem site e com WhatsApp/Instagram encontrada em {locationLabel || city}.
          </p>
          {totalScanned > 0 ? (
            <p>
              Foram analisadas {totalScanned} empresas no Google Maps, mas todas já possuíam site
              próprio ou não informavam celular/WhatsApp nem Instagram.
            </p>
          ) : (
            <p>Tente remover o filtro de bairro, escolher outra cidade ou ajustar o nicho.</p>
          )}
        </div>
      ) : !searching && !errorMsg ? (
        <div className="border border-dashed border-white/[0.12] rounded-xl p-8 text-center text-xs text-zinc-500">
          Clique em <span className="text-zinc-200 font-medium">Buscar Empresas Reais</span> para
          listar estabelecimentos de <span className="text-zinc-300">{niche}</span> em{' '}
          <span className="text-zinc-300">{locationLabel || city}</span>{' '}
          <strong className="text-zinc-300">sem site próprio</strong> e com{' '}
          <strong className="text-zinc-300">WhatsApp ou Instagram</strong>.
        </div>
      ) : null}
    </div>
  );
};

export const GoogleMapsLeadsPanel: React.FC<GoogleMapsLeadsPanelProps> = (props) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const regionCode = REGION_CODE_MAP[props.country] ?? 'BR';

  if (!apiKey) {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>
            Chave do Google Maps (<code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code>) não
            configurada.
          </span>
        </div>
        <a
          href={props.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.02] text-xs font-medium text-zinc-200 hover:bg-white/[0.06] transition-colors"
        >
          <MapPin className="w-3.5 h-3.5" />
          Pesquisar manualmente no Google Maps
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language={regionCode === 'US' ? 'en-US' : 'pt-BR'}
      region={regionCode}
      libraries={['places']}
    >
      <InnerPlacesSearch {...props} regionCode={regionCode} />
    </APIProvider>
  );
};

export default GoogleMapsLeadsPanel;