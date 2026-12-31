const TITHI_NAMES = [
  'Pratipat', 'Dvitīyā', 'Tṛtīyā', 'Caturthī', 'Pañcamī',
  'Ṣaṣṭhī', 'Saptamī', 'Aṣṭamī', 'Navamī', 'Daśamī',
  'Ekādaśī', 'Dvādaśī', 'Trayodaśī', 'Caturdaśī', 'Pūrṇimā',
  'Pratipat', 'Dvitīyā', 'Tṛtīyā', 'Caturthī', 'Pañcamī',
  'Ṣaṣṭhī', 'Saptamī', 'Aṣṭamī', 'Navamī', 'Daśamī',
  'Ekādaśī', 'Dvādaśī', 'Trayodaśī', 'Caturdaśī', 'Amāvasyā',
];

const NAKSHATRA_NAMES = [
  'Aśvinī', 'Bharaṇī', 'Kṛttikā', 'Rohiṇī', 'Mṛgaśīrṣa', 'Ārdrā',
  'Punarvasu', 'Puṣya', 'Āśleṣā', 'Maghā', 'Pūrva Phālgunī', 'Uttara Phālgunī',
  'Hasta', 'Citrā', 'Svātī', 'Viśākhā', 'Anurādhā', 'Jyeṣṭhā',
  'Mūla', 'Pūrvāṣāḍhā', 'Uttarāṣāḍhā', 'Śravaṇa', 'Dhaniṣṭhā', 'Śatabhiṣā',
  'Pūrva Bhādrapadā', 'Uttara Bhādrapadā', 'Revatī',
];

function normDeg(d: number): number {
  const r = d % 360;
  return r < 0 ? r + 360 : r;
}

function formatMinOfDay(mins: number): string {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const suffix = h24 >= 12 ? 'pm' : 'am';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${suffix}`;
}

export interface DayPanchang {
  paksha: string;
  tithi: string;
  nakshatra: string;
  brahmaMuhurta: string;
  sunrise: string;
  noon: string;
  sunset: string;
}

export function computeDayPanchang(year: number, monthIdx: number, day: number, lat: number, lon: number): DayPanchang {
  // Julian Day at 06:00 local (approx 00:30 UTC for IST)
  const dateUtc = Date.UTC(year, monthIdx, day, 0, 30, 0);
  const jd = dateUtc / 86400000 + 2440587.5;
  const d = jd - 2451545.0;

  // Mean Sun & Moon longitudes (degrees)
  const sunMean = normDeg(280.460 + 0.9856474 * d);
  const sunAnom = normDeg(357.528 + 0.9856003 * d) * (Math.PI / 180);
  const sunLon = normDeg(sunMean + 1.915 * Math.sin(sunAnom) + 0.020 * Math.sin(2 * sunAnom));

  const moonMean = normDeg(218.316 + 13.176396 * d);
  const moonAnom = normDeg(134.963 + 13.064993 * d) * (Math.PI / 180);
  const moonLon = normDeg(moonMean + 6.289 * Math.sin(moonAnom));

  // Lahiri-approx ayanamsa (~24.24 deg in 2027) for Nakshatra
  const moonSidereal = normDeg(moonLon - 24.24);
  const nakIdx = Math.floor(moonSidereal / (360 / 27)) % 27;

  const diff = normDeg(moonLon - sunLon);
  const tithiIdx = (Math.floor(diff / 12) + 29) % 30;
  const paksha = tithiIdx < 15 ? 'Gaura Pakṣa' : 'Kṛṣṇa Pakṣa';

  // Solar sunrise / sunset for IST (+5.5h = 330 min)
  const startOfYear = Date.UTC(year, 0, 0);
  const dayOfYear = Math.floor((Date.UTC(year, monthIdx, day) - startOfYear) / 86400000);
  const gamma = (2 * Math.PI / 365) * (dayOfYear - 1);
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma);

  const latRad = lat * (Math.PI / 180);
  const zenith = 90.833 * (Math.PI / 180);
  const cosHa = Math.max(-1, Math.min(1, (Math.cos(zenith) / (Math.cos(latRad) * Math.cos(decl))) - Math.tan(latRad) * Math.tan(decl)));
  const haDeg = Math.acos(cosHa) * (180 / Math.PI);

  const tzOffsetMin = 330; // IST
  const noonMin = 720 - 4 * lon - eqTime + tzOffsetMin;
  const sunriseMin = noonMin - 4 * haDeg;
  const sunsetMin = noonMin + 4 * haDeg;
  const brahmaMin = sunriseMin - 96;

  return {
    paksha,
    tithi: TITHI_NAMES[tithiIdx],
    nakshatra: NAKSHATRA_NAMES[nakIdx],
    brahmaMuhurta: formatMinOfDay(brahmaMin),
    sunrise: formatMinOfDay(sunriseMin),
    noon: formatMinOfDay(noonMin),
    sunset: formatMinOfDay(sunsetMin),
  };
}
