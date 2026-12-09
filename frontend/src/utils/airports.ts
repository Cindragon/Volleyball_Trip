/**
 * Nearest international airport(s) for each team's home city, as IATA codes.
 * Keys are the `city` values the seed data uses. When a city has several
 * airports they are comma-separated, the main one for long-haul arrivals first;
 * flight links only use that first code.
 *
 * Teams added later through the admin page have no entry until one is added
 * here, and their pages simply show no flight link.
 */
export const CITY_AIRPORTS: Record<string, string> = {
  // Italy — SuperLega
  Perugia: 'PEG',
  Trento: 'VRN',                  // Verona Villafranca, ~90 km
  Milan: 'MXP,LIN,BGY',
  'Civitanova Marche': 'AOI',     // Ancona Falconara
  Modena: 'BLQ',                  // Bologna
  'Cisterna di Latina': 'FCO,CIA',
  Cuneo: 'TRN,CUF',               // Turin; Cuneo Levaldigi has few routes
  Verona: 'VRN',
  Padova: 'VCE,TSF',
  Monza: 'MXP,LIN,BGY',
  Grottazzolina: 'AOI',           // left the league in 2026-27; kept for older trips
  Pordenone: 'VCE,TSF',           // Tinet Prata di Pordenone
  Piacenza: 'LIN,MXP,BGY',        // Linate is closest

  // Japan — SV.League
  Kitahiroshima: 'CTS',           // New Chitose
  Sapporo: 'CTS',
  Tokyo: 'NRT,HND',
  Nagano: 'TOY,HND',              // Toyama has Taipei flights; Matsumoto is domestic only
  Matsumoto: 'TOY,HND',           // Matsumoto airport (MMJ) is domestic only
  Mishima: 'FSZ,HND',             // Mt. Fuji Shizuoka
  Kariya: 'NGO',                  // Chubu Centrair
  Nagoya: 'NGO',
  Osaka: 'KIX,ITM',
  Sakai: 'KIX,ITM',
  Hiroshima: 'HIJ',
  Ichikikushikino: 'KOJ',         // Kagoshima

  // Poland — TAURON Liga (PlusLiga)
  Katowice: 'KTW,KRK',
  'Jastrzębie-Zdrój': 'KTW,KRK',
  'Kędzierzyn-Koźle': 'KTW',
  Warsaw: 'WAW,WMI',
  'Rzeszów': 'RZE',
  Zawiercie: 'KTW',
  Olsztyn: 'SZY',                 // Olsztyn-Mazury
  'Bełchatów': 'LCJ',             // Łódź
  'Gdańsk': 'GDN',
  Lublin: 'LUZ',
  'Suwałki': 'KUN,VNO',           // Kaunas, Lithuania, ~110 km
  'Gorzów Wielkopolski': 'SZZ,BER,POZ',
  'Chełm': 'LUZ',
  'Częstochowa': 'KTW',
  Lviv: 'RZE',                    // Barkom's old home; kept for older trips

  // Turkey — Efeler Ligi
  Ankara: 'ESB',
  'İstanbul': 'IST,SAW',
  Bursa: 'YEI,SAW',
  Hatay: 'HTY',
  'İzmir': 'ADB',
  'Kahramanmaraş': 'GZT,KCM',     // Kahramanmaraş (KCM) is domestic only
  Sungurlu: 'ESB',                // Ankara, ~170 km
  Gebze: 'SAW',
  Gaziantep: 'GZT',
  Alanya: 'GZP,AYT',              // Gazipaşa-Alanya
  'Akkuş': 'OGU',                 // Ordu-Giresun
  Cizre: 'MQM,NKT',               // Mardin; Şırnak (NKT) is closer but domestic only
};

/** Airport codes for a city, main one first; empty when the city is unknown. */
export function airportsForCity(city: string | undefined | null): string[] {
  if (!city) return [];
  const codes = CITY_AIRPORTS[city.trim()];
  return codes ? codes.split(',').map(c => c.trim()).filter(Boolean) : [];
}
