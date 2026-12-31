import React, { useEffect, useRef, useState } from 'react';
import { registerPlugin } from '@capacitor/core';
import {
  BookOpen, Bookmark, Check, Clock, Copy, Download, Music, Palette,
  Pause, Play, RefreshCw, Search, Settings, Smartphone, Sun, Trash2, Volume2
} from 'lucide-react';
import { VAISHNAVA_SONGS } from './data/vaishnavaSongs';
import { ISKCON_2027_FESTIVALS } from './data/iskcon2027Festivals';
import { computeDayPanchang } from './utils/panchangEngine';

const AmrtavaniWallpaper = registerPlugin<{
  applyBase64Wallpaper: (opts: { base64: string; target: 'both' | 'lock' | 'home' }) => Promise<{ applied: boolean }>;
  savePreferences: (opts: {
    apiBaseUrl?: string;
    wallpaperTarget?: 'both' | 'lock' | 'home';
    locIndex?: number;
    colorMode?: 'daily' | 'locked';
    lockedPaletteIndex?: number;
    language?: string;
  }) => Promise<{ saved: boolean }>;
  scheduleGayatriReminders: (opts: { pratah: string; madhyahna: string; sayam: string }) => Promise<{ scheduled: boolean }>;
  cancelGayatriReminders: () => Promise<{ cancelled: boolean }>;
  scheduleSadhanaReminders: () => Promise<{ scheduled: boolean }>;
  cancelSadhanaReminders: () => Promise<{ cancelled: boolean }>;
  scheduleGovindamAlarm: () => Promise<{ scheduled: boolean }>;
  cancelGovindamAlarm: () => Promise<{ cancelled: boolean }>;
}>('AmrtavaniWallpaper');

interface Quotation {
  id: string;
  exactQuote: string;
  originalLanguage: string;
  englishTranslation?: string;
  contextualNote?: string;
  pageReference?: string;
  audioUrl?: string;
  clipStartSec?: number;
  clipEndSec?: number;
  sourceTitle: string;
  sourceInstitution: string;
  recordedDate?: string;
  locationRecorded?: string;
  attributionText: string;
}

interface PhotoAsset {
  id: string;
  imageUrl: string;
  caption: string;
  locationTaken?: string;
  dateTaken?: string;
  attributionText: string;
}

interface PanchangSummary {
  paksha: string;
  tithi: string;
  vaishnavaMonth: string;
  gaurabdaYear: string;
  isEkadashi: boolean;
  paranaWindow?: string | null;
  upcomingEvents?: Array<{
    date: string;
    title: string;
    eventType: string;
    paranaWindow?: string | null;
  }>;
}

interface GayatriTimings {
  date: string;
  timezone: string;
  sunrise: string;
  solarNoon: string;
  sunset: string;
  brahmaMuhurtaStart: string;
  pratahSandhyaWindow: string;
  madhyahnaSandhyaWindow: string;
  sayamSandhyaWindow: string;
}

const SACRED_LOCATIONS = [
  { name: 'Imphal, Manipur', lat: 24.8170, lon: 93.9368, tz: 'Asia/Kolkata' },
  { name: 'Śrī Vṛndāvana Dhāma', lat: 27.5806, lon: 77.7006, tz: 'Asia/Kolkata' },
  { name: 'Śrīdhāma Māyāpur', lat: 23.4231, lon: 88.3881, tz: 'Asia/Kolkata' },
  { name: 'Hyderabad, Telangana', lat: 17.4401, lon: 78.3489, tz: 'Asia/Kolkata' },
  { name: 'Nalgonda, Telangana', lat: 17.0575, lon: 79.2684, tz: 'Asia/Kolkata' },
  { name: 'Tirupati, Andhra Pradesh', lat: 13.6288, lon: 79.4192, tz: 'Asia/Kolkata' },
  { name: 'Bengaluru, Karnataka', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata' },
  { name: 'Chennai, Tamil Nadu', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' },
  { name: 'Mumbai, Maharashtra', lat: 19.0760, lon: 72.8777, tz: 'Asia/Kolkata' },
  { name: 'New Delhi, Delhi', lat: 28.6139, lon: 77.2090, tz: 'Asia/Kolkata' },
  { name: 'Kolkata, West Bengal', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' },
  { name: 'Jagannātha Purī, Odisha', lat: 19.8135, lon: 85.8312, tz: 'Asia/Kolkata' },
  { name: 'Udupi, Karnataka', lat: 13.3409, lon: 74.7421, tz: 'Asia/Kolkata' },
];

const GENTLE_PALETTES = [
  { name: 'Sandalwood Cream', bg: '#FAF6EE', accent: '#1B4332', card: '#FFFFFF' },
  { name: 'Lotus Dawn', bg: '#FDF4F2', accent: '#7A2E3A', card: '#FFFFFF' },
  { name: 'Tulasī Sage', bg: '#F2F7F4', accent: '#1B4332', card: '#FFFFFF' },
  { name: 'Vṛndāvana Saffron', bg: '#FDF6EC', accent: '#8C4A19', card: '#FFFFFF' },
  { name: 'Yamunā Mist', bg: '#F2F6FA', accent: '#1E3F5A', card: '#FFFFFF' },
  { name: 'Kadamba Gold', bg: '#FAF7ED', accent: '#6E5314', card: '#FFFFFF' },
  { name: 'Rādhākuṇḍa Rose', bg: '#FBF3F7', accent: '#6B274B', card: '#FFFFFF' },
];

const SAVED_STORAGE_KEY = 'amrtavani_mobile_saved_quotes';
const SETTINGS_KEY = 'amrtavani_mobile_prefs';

function toAmPm(time24: string): string {
  if (!time24) return '';
  const parts = time24.trim().split(':');
  if (parts.length < 2) return time24;
  let h = parseInt(parts[0], 10);
  const m = parts[1].padStart(2, '0');
  const suffix = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return `${h}:${m} ${suffix}`;
}

function formatWindowAmPm(win: string): string {
  if (!win) return '';
  if (!win.includes('–') && !win.includes('-')) return toAmPm(win);
  const sep = win.includes('–') ? '–' : '-';
  const [a, b] = win.split(sep);
  return `${toAmPm(a)} – ${toAmPm(b)}`;
}

function isWindowPassed(win: string): boolean {
  const sep = win.includes('�') ? '�' : win.includes('-') ? '-' : null;
  if (!sep) return false;
  const endStr = win.split(sep)[1]?.trim().toLowerCase();
  if (!endStr) return false;
  const match = endStr.match(/^(\d{1,2}):(\d{2})(?:\s*(am|pm))?$/);
  if (!match) return false;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const ampm = match[3];
  if (ampm === 'pm' && h < 12) h += 12;
  if (ampm === 'am' && h === 12) h = 0;
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() > h * 60 + m;
}

class TabErrorBoundary extends React.Component<{ children: React.ReactNode; onReset: () => void }, { error: Error | null }> {
  constructor(props: { children: React.ReactNode; onReset: () => void }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '24px', textAlign: 'center', color: '#3D1E14' }}>
          <div style={{ fontWeight: 700, marginBottom: '8px' }}>Could not load this tab</div>
          <div style={{ fontSize: '12px', color: '#7D6E5D', marginBottom: '16px' }}>{this.state.error.message}</div>
          <button onClick={() => { this.setState({ error: null }); this.props.onReset(); }} style={{ padding: '8px 18px', borderRadius: '999px', background: '#1B4332', color: '#fff', border: 'none', fontWeight: 600 }}>
            Back to Today
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const [tab, setTab] = useState<'today' | 'wallpaper' | 'archive' | 'bhajans' | 'panchang' | 'settings'>(() => {
    const saved = sessionStorage.getItem('sripadavani_active_tab');
    return (saved === 'today' || saved === 'wallpaper' || saved === 'archive' || saved === 'bhajans' || saved === 'panchang' || saved === 'settings') ? saved : 'today';
  });
  const [songSearch, setSongSearch] = useState('');
  const [songCategory, setSongCategory] = useState<string>('All');
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);
  const [festivalMonth, setFestivalMonth] = useState<string>('All');
  const [ekadashiOnly, setEkadashiOnly] = useState(false);
  const [gayatriReminders, setGayatriReminders] = useState<boolean>(() => localStorage.getItem('sripadavani_gayatri_reminders') !== 'false');
  const detectCurrentCity = async () => {
    const fallbackByIp = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/');
        if (res.ok) {
          const d = await res.json();
          if (d.latitude && d.longitude) {
            const name = [d.city, d.region].filter(Boolean).join(', ') || `${Number(d.latitude).toFixed(2)}, ${Number(d.longitude).toFixed(2)}`;
            updatePrefs({ customLocation: { name, lat: Number(d.latitude), lon: Number(d.longitude) } });
            return;
          }
        }
      } catch {
        // Ignore
      }
      updatePrefs({ customLocation: { name: 'Hyderabad, Telangana', lat: 17.4401, lon: 78.3489 } });
    };

    if (!navigator.geolocation) {
      await fallbackByIp();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        let name = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
          if (res.ok) {
            const data = await res.json();
            const a = data.address || {};
            const city = a.city || a.town || a.village || a.county || '';
            const state = a.state || '';
            if (city && state) name = `${city}, ${state}`;
            else if (city || state) name = city || state;
          }
        } catch {
          // Fallback to coordinates
        }
        updatePrefs({ customLocation: { name, lat, lon } });
      },
      () => { fallbackByIp(); },
      { timeout: 5000 }
    );
  };

  useEffect(() => {
    if (!prefs.customLocation) detectCurrentCity();
  }, []);
  const [sadhanaReminders, setSadhanaReminders] = useState<boolean>(() => localStorage.getItem('sripadavani_sadhana_reminders') !== 'false');
  const [govindamAlarm, setGovindamAlarm] = useState<boolean>(() => localStorage.getItem('sripadavani_govindam_418') !== 'false');
  const [calendarYear, setCalendarYear] = useState<number>(() => new Date().getFullYear());
  const [calendarMonthIdx, setCalendarMonthIdx] = useState<number>(() => new Date().getMonth());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(null);
  const [todayQuote, setTodayQuote] = useState<Quotation | null>({
    id: 'quote-today-2026-12-30',
    exactQuote: 'When you come to the human platform you have a choice, by practice of spiritual culture you can go beyond this human platform or by not practicing spiritual culture you may go to the undesirable lower forms of life.',
    originalLanguage: 'en',
    sourceTitle: 'Lecture - Cherbourg, France',
    sourceInstitution: 'Bhaktivedanta Institute',
    recordedDate: 'June 13th, 1992',
    locationRecorded: 'Cherbourg, France',
    attributionText: 'Srila Bhaktisvarupa Damodara Swami',
  });
  const dailyPhotoIdx = ((new Date().getDate() + new Date().getMonth() * 31) % 15) + 1;
  const dailyPhotoPath = `/images/maharaj-${String(dailyPhotoIdx).padStart(2, '0')}.jpg`;
  const [todayPhoto, setTodayPhoto] = useState<PhotoAsset | null>({
    id: 'photo-today-2026-12-30',
    imageUrl: '/images/maharaj-quote-of-the-day.jpg',
    caption: 'His Divine Grace Bhaktisvarupa Damodara Swami Maharaj',
    locationTaken: 'France',
    attributionText: '',
  });
  const [observanceNote, setObservanceNote] = useState<string | null>(null);
  const [panchang, setPanchang] = useState<PanchangSummary | null>(() => {
    const now = new Date();
    const dp = computeDayPanchang(now.getFullYear(), now.getMonth() + 1, now.getDate(), 17.385, 78.4867);
    return {
      paksha: dp.paksha,
      tithi: dp.tithi,
      vaishnavaMonth: 'Narayana (Pausa)',
      gaurabdaYear: `Gaurabda ${now.getFullYear() - 1486}`,
      isEkadashi: dp.tithi === 'Ekadasi' || dp.tithi === 'Ekādaśī',
      paranaWindow: (dp.tithi === 'Ekadasi' || dp.tithi === 'Ekādaśī') ? `${dp.sunrise} – 10:15 am` : null,
      upcomingEvents: [
        { title: 'Saphala Ekadasi', date: '2027-01-03', eventType: 'Ekadasi', paranaWindow: '06:42 am – 10:18 am' },
        { title: 'Srila Bhaktisiddhanta Sarasvati Thakura — Disappearance', date: '2027-01-07', eventType: 'Disappearance', paranaWindow: null },
        { title: 'Putrada Ekadasi', date: '2027-01-18', eventType: 'Ekadasi', paranaWindow: '06:44 am – 10:21 am' },
        { title: 'Sri Advaita Acarya — Appearance', date: '2027-01-25', eventType: 'Appearance', paranaWindow: null },
        { title: 'Nityananda Trayodasi (Lord Nityananda Appearance)', date: '2027-02-01', eventType: 'Appearance', paranaWindow: null },
      ]
    };
  });
  const [archiveQuotes, setArchiveQuotes] = useState<Quotation[]>([
    {
      id: 'quote-dec-28',
      exactQuote: 'By the good association of the sages and saintly people even the child in the womb of the mother can be elevated to a higher stage of Krishna consciousness.',
      originalLanguage: 'en',
      sourceTitle: 'Lecture - Toulon, France',
      sourceInstitution: 'Bhaktivedanta Institute',
      recordedDate: 'July 12th, 1988',
      locationRecorded: 'Monteux, France',
      attributionText: 'Srila Bhaktisvarupa Damodara Swami',
    },
    {
      id: 'quote-dec-15',
      exactQuote: 'Bhakti is the inherent function and duty of the living entity to serve the Lord, to please the Lord under all circumstances, unconditionally, without any conditions.',
      originalLanguage: 'en',
      sourceTitle: 'Lecture - Mumbai, India',
      sourceInstitution: 'Bhaktivedanta Institute',
      recordedDate: 'July 14th, 1997',
      locationRecorded: 'Mumbai, India',
      attributionText: 'Srila Bhaktisvarupa Damodara Swami',
    },
    {
      id: 'quote-dec-16',
      exactQuote: 'To remain busy thinking about how to please Krishna is actually the secret of success, the secret of freeing oneself from the entanglement of this material world, called maya.',
      originalLanguage: 'en',
      sourceTitle: 'Lecture - Treziers, France',
      sourceInstitution: 'Bhaktivedanta Institute',
      recordedDate: 'July 4th, 1992',
      locationRecorded: 'Treziers, France',
      attributionText: 'Srila Bhaktisvarupa Damodara Swami',
    },
    {
      id: 'quote-dec-17',
      exactQuote: "One must be willing to admit one's own mistakes, one's own follies, voluntarily. This is the beginning of spiritual culture.",
      originalLanguage: 'en',
      sourceTitle: 'Lecture - Cherbourg, France',
      sourceInstitution: 'Bhaktivedanta Institute',
      recordedDate: 'June 13th, 1992',
      locationRecorded: 'Cherbourg, France',
      attributionText: 'Srila Bhaktisvarupa Damodara Swami',
    },
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Preferences (Kripa Bindu style)
  const [prefs, setPrefs] = useState<{
    locIndex: number;
    showGayatriOnToday: boolean;
    hidePassedGayatri: boolean;
    colorMode: 'daily' | 'locked';
    lockedPaletteIndex: number;
    wallpaperTarget: 'both' | 'lock' | 'home';
    language: string;
    customLocation?: { name: string; lat: number; lon: number } | null;
  }>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw
        ? { language: 'en', ...JSON.parse(raw) }
        : {
            locIndex: 0,
            showGayatriOnToday: true,
            hidePassedGayatri: true,
            colorMode: 'daily',
            lockedPaletteIndex: 0,
            wallpaperTarget: 'both',
            language: 'en',
          };
    } catch {
      return {
        locIndex: 0,
        showGayatriOnToday: true,
        hidePassedGayatri: true,
        colorMode: 'daily',
        lockedPaletteIndex: 0,
        wallpaperTarget: 'both',
        language: 'en',
      };
    }
  });

  const updatePrefs = (patch: Partial<typeof prefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    AmrtavaniWallpaper.savePreferences({
      wallpaperTarget: next.wallpaperTarget,
      locIndex: next.locIndex,
      colorMode: next.colorMode,
      lockedPaletteIndex: next.lockedPaletteIndex,
      language: next.language,
    }).catch(() => {});
  };

  const activePalette =
    prefs.colorMode === 'daily'
      ? GENTLE_PALETTES[new Date().getDay() % GENTLE_PALETTES.length]
      : GENTLE_PALETTES[prefs.lockedPaletteIndex % GENTLE_PALETTES.length];

  const [timings, setTimings] = useState<GayatriTimings | null>(null);
  const [savedQuotes, setSavedQuotes] = useState<Quotation[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Quotation[]) : [];
    } catch {
      return [];
    }
  });

  const persistSaved = (next: Quotation[]) => {
    setSavedQuotes(next);
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
  };

  const toggleSave = (q: Quotation) => {
    const exists = savedQuotes.some((item) => item.id === q.id);
    const next = exists ? savedQuotes.filter((item) => item.id !== q.id) : [q, ...savedQuotes];
    persistSaved(next);
  };

  const copyQuote = (q: Quotation) => {
    const formatted = `"${q.exactQuote}”\n— His Divine Grace Bhaktisvarupa Damodara Swami Maharaj (${q.sourceTitle})`;
    navigator.clipboard.writeText(formatted);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleVoiceClip = () => {
    if (!todayQuote?.audioUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(todayQuote.audioUrl);
      audioRef.current.onended = () => setIsPlaying(false);
      audioRef.current.ontimeupdate = () => {
        if (
          todayQuote.clipEndSec != null &&
          audioRef.current &&
          audioRef.current.currentTime >= todayQuote.clipEndSec
        ) {
          audioRef.current.pause();
          setIsPlaying(false);
        }
      };
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (todayQuote.clipStartSec != null) {
        audioRef.current.currentTime = todayQuote.clipStartSec;
      }
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const [wallpaperStatus, setWallpaperStatus] = useState<string | null>(null);

  const downloadWallpaperPng = async (applyToPhone = false, silent = false) => {
    if (!todayQuote) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 2400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgHex = '#D4ADA0';
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let textStartY = 1280;
    const loadImg = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => resolve(i);
      i.onerror = () => reject();
      i.src = url;
    });
    try {
      let img: HTMLImageElement;
      let useDefaultCrop = false;
      try {
        const rawUrl = todayPhoto?.imageUrl || '/images/maharaj-quote-of-the-day.jpg';
        const imgUrl = rawUrl.startsWith('http') ? `${API_BASE}/api/v1/public/proxy-image?url=${encodeURIComponent(rawUrl)}` : rawUrl;
        img = await loadImg(imgUrl);
        useDefaultCrop = !todayPhoto?.imageUrl || todayPhoto.id === 'default-maharaj' || todayPhoto.imageUrl.includes('maharaj-quote-of-the-day') || todayPhoto.imageUrl.includes('dailyquotes.blob.core.windows.net');
      } catch {
        img = await loadImg('/images/maharaj-quote-of-the-day.jpg');
        useDefaultCrop = true;
      }
      const photoH = 1220;
      if (useDefaultCrop) {
        const sx = Math.round(img.naturalWidth * 0.25);
        const sy = Math.round(img.naturalHeight * 0.16);
        const sw = Math.round(img.naturalWidth * 0.50);
        const sh = Math.round(img.naturalHeight * 0.46);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 1080, photoH);
      } else {
        const size = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = Math.round((img.naturalWidth - size) / 2);
        const sy = Math.round(Math.max(0, (img.naturalHeight - size) * 0.2));
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 1080, photoH);
      }
      const grad = ctx.createLinearGradient(0, photoH - 360, 0, photoH);
        grad.addColorStop(0, 'rgba(44, 30, 22, 0)');
        grad.addColorStop(1, bgHex);
        ctx.fillStyle = grad;
        ctx.fillRect(0, photoH - 360, 1080, 360);
      } catch {
        textStartY = 700;
      }

    const dateLabel = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).toUpperCase();
    ctx.fillStyle = '#3D1E14';
    ctx.font = '600 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`--  ${dateLabel}  --`, 540, textStartY);

    if (panchang) {
      ctx.fillStyle = '#3D1E14';
      ctx.font = '26px sans-serif';
      ctx.fillText(
        `${panchang.paksha.split(' ')[0]} paksa | ${panchang.tithi} | ${panchang.vaishnavaMonth} | ${panchang.gaurabdaYear}`,
        540,
        textStartY + 52
      );
    }

    const quoteBody = prefs.language === 'en' && todayQuote.englishTranslation ? todayQuote.englishTranslation : todayQuote.exactQuote;
    const quoteWords = `"${quoteBody}"`.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    ctx.font = 'italic 40px Georgia, serif';
    for (const w of quoteWords) {
      const test = currentLine + w + ' ';
      if (ctx.measureText(test).width > 820 && currentLine !== '') {
        lines.push(currentLine.trim());
        currentLine = w + ' ';
      } else {
        currentLine = test;
      }
    }
    if (currentLine.trim()) lines.push(currentLine.trim());

    const boxTop = textStartY + 100;
    const lineH = 56;
    const boxH = lines.length * lineH + 64;
    ctx.fillStyle = 'rgba(255, 248, 245, 0.72)';
    ctx.fillRect(80, boxTop, 920, boxH);
    ctx.strokeStyle = 'rgba(107, 52, 36, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(80, boxTop, 920, boxH);

    ctx.fillStyle = '#2C140C';
    let qY = boxTop + 62;
    for (const ln of lines) {
      ctx.fillText(ln, 540, qY);
      qY += lineH;
    }

    const locForG = SACRED_LOCATIONS[prefs.locIndex] || SACRED_LOCATIONS[0];
    const dpForG = computeDayPanchang(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate(), locForG.lat, locForG.lon);
    const gPratah = timings?.pratahSandhyaWindow ? formatWindowAmPm(timings.pratahSandhyaWindow) : dpForG.sunrise;
    const gMadhyahna = timings?.madhyahnaSandhyaWindow ? formatWindowAmPm(timings.madhyahnaSandhyaWindow) : dpForG.noon;
    const gSayam = timings?.sayamSandhyaWindow ? formatWindowAmPm(timings.sayamSandhyaWindow) : dpForG.sunset;
    {
      const gY = boxTop + boxH + 70;
      ctx.fillStyle = '#5A2D1E';
      ctx.font = '600 22px sans-serif';
      ctx.fillText('— GAYATRI —', 540, gY);
      const cols = [
        { label: 'Pratah', val: gPratah },
        { label: 'Madhyahna', val: gMadhyahna },
        { label: 'Sayam', val: gSayam },
      ];
      cols.forEach((c, idx) => {
        const x = 90 + idx * 310;
        ctx.fillStyle = 'rgba(255, 248, 245, 0.55)';
        ctx.fillRect(x, gY + 24, 280, 96);
        ctx.fillStyle = '#3D1E14';
        ctx.font = '700 22px sans-serif';
        ctx.fillText(c.label, x + 140, gY + 62);
        ctx.font = '500 20px sans-serif';
        ctx.fillText(c.val, x + 140, gY + 96);
      });
    }

    ctx.fillStyle = '#B8A898';
    ctx.font = '24px sans-serif';
    const dataUrl = canvas.toDataURL('image/png');
    if (applyToPhone) {
      try {
        await AmrtavaniWallpaper.applyBase64Wallpaper({
          base64: dataUrl,
          target: prefs.wallpaperTarget,
        });
        setWallpaperStatus('Wallpaper applied to your device!');
        setTimeout(() => setWallpaperStatus(null), 3500);
        if (todayQuote?.id) {
          localStorage.setItem('sripadavani_last_wallpaper_quote_id', todayQuote.id);
        }
        return;
      } catch {
        if (silent) return;
        setWallpaperStatus('Native wallpaper plugin unavailable in browser; downloading PNG instead.');
        setTimeout(() => setWallpaperStatus(null), 3500);
      }
    }
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `sripada-vani-wallpaper-${new Date().toISOString().slice(0, 10)}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Srila Sripada Vani Wallpaper' });
        setWallpaperStatus('Wallpaper shared / saved!');
        setTimeout(() => setWallpaperStatus(null), 3500);
        return;
      }
    } catch {
      // Fall back to anchor download
    }
    const link = document.createElement('a');
    link.download = `sripada-vani-wallpaper-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = dataUrl;
    link.click();
    setWallpaperStatus('Wallpaper downloaded!');
    setTimeout(() => setWallpaperStatus(null), 3500);
  };

  useEffect(() => {
    if (!todayQuote?.id) return;
    const lastId = localStorage.getItem('sripadavani_last_wallpaper_quote_id');
    if (lastId === todayQuote.id) return;
    let cancelled = false;
    (async () => {
      try {
        await downloadWallpaperPng(true, true);
        if (!cancelled) {
          localStorage.setItem('sripadavani_last_wallpaper_quote_id', todayQuote.id);
        }
      } catch {
        // Ignore in browser/non-native environments
      }
    })();
    return () => { cancelled = true; };
  }, [todayQuote?.id, todayPhoto?.imageUrl]);

  useEffect(() => {
    sessionStorage.setItem('sripadavani_active_tab', tab);
    window.scrollTo(0, 0);
  }, [tab, selectedSongId]);

  useEffect(() => {
    if (selectedSongId || tab !== 'today') {
      window.history.pushState({ tab, song: selectedSongId || null }, '');
    }
  }, [tab, selectedSongId]);

  useEffect(() => {
    const handleBack = () => {
      if (selectedSongId) {
        setSelectedSongId(null);
        return true;
      }
      if (tab !== 'today') {
        setTab('today');
        return true;
      }
      return false;
    };
    (window as unknown as { __amrtavaniHandleBack?: () => boolean }).__amrtavaniHandleBack = handleBack;
    window.addEventListener('popstate', handleBack);
    return () => {
      window.removeEventListener('popstate', handleBack);
      delete (window as unknown as { __amrtavaniHandleBack?: () => boolean }).__amrtavaniHandleBack;
    };
  }, [selectedSongId, tab]);

  const [currentDateKey, setCurrentDateKey] = useState<string>(() => new Date().toDateString());

  useEffect(() => {
    const checkDateChange = () => {
      const nextKey = new Date().toDateString();
      if (nextKey !== currentDateKey) {
        setCurrentDateKey(nextKey);
        const loc = SACRED_LOCATIONS[prefs.locIndex] || SACRED_LOCATIONS[0];
        const now = new Date();
        const dp = computeDayPanchang(now.getFullYear(), now.getMonth() + 1, now.getDate(), loc.lat, loc.lon);
        setPanchang({
          tithi: dp.tithi,
          paksha: dp.paksha,
          gaurabdaYear: `Gaurabda ${now.getFullYear() - 1486}`,
          vaishnavaMonth: panchang?.vaishnavaMonth || 'Narayana (Pausa)',
          isEkadashi: dp.tithi === 'Ekadasi' || dp.tithi === 'Ekādaśī',
          paranaWindow: (dp.tithi === 'Ekadasi' || dp.tithi === 'Ekādaśī') ? `${dp.sunrise} – 10:15 am` : null,
          upcomingEvents: panchang?.upcomingEvents || []
        });
        loadTodayAndArchive(searchQuery);
        loadGayatri(prefs.locIndex);
      }
    };
    const timer = setInterval(checkDateChange, 60000);
    const onVis = () => { if (document.visibilityState === 'visible') checkDateChange(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [currentDateKey, prefs.locIndex, searchQuery]);

  const API_BASE = 'https://srila-sripada-vani-api.onrender.com';

  useEffect(() => {
    try {
      const cq = localStorage.getItem('sripadavani_cached_today_quote');
      if (cq) setTodayQuote(JSON.parse(cq));
      const cp = localStorage.getItem('sripadavani_cached_today_photo');
      if (cp) setTodayPhoto(JSON.parse(cp));
    } catch {}
  }, []);

const SUPABASE_URL = 'https://bsgfernznujhahzuaxnh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzZ2Zlcm56bnVqaGFoenVheG5oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg3MTg1MzksImV4cCI6MjExNDI5NDUzOX0.-9TbgwMgOwHHYapRcpSkybZttH2ukefaxS9zSInln8o';

const loadTodayAndArchive = async (qStr = '') => {
    setLoading(true);
    try {
      const sbRes = await fetch(
        `${SUPABASE_URL}/rest/v1/daily_quotes?select=*&order=quote_date.desc&limit=30`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } }
      );
      if (sbRes.ok) {
        const rows = await sbRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const mapped: Quotation[] = rows.map((r: { id: string; exact_quote: string; source_title?: string; quote_date?: string }) => ({
            id: r.id,
            exactQuote: r.exact_quote,
            originalLanguage: 'en',
            pageReference: r.quote_date || undefined,
            sourceTitle: r.source_title || 'Daily Quote',
            sourceInstitution: '',
            attributionText: 'His Divine Grace Bhaktisvarupa Damodara Swami (Dr. T. D. Singh)',
          }));
          setArchiveQuotes(mapped);
          if (!qStr.trim()) {
            setTodayQuote(mapped[0]);
            try { localStorage.setItem('sripadavani_cached_today_quote', JSON.stringify(mapped[0])); } catch {}
            if (rows[0].photo_url) {
              const photoObj: PhotoAsset = {
                id: rows[0].id,
                imageUrl: rows[0].photo_url,
                caption: `Quote of the day — ${rows[0].quote_date || ''}`,
                attributionText: 'His Divine Grace Bhaktisvarupa Damodara Swami (Dr. T. D. Singh)',
              };
              setTodayPhoto(photoObj);
              try { localStorage.setItem('sripadavani_cached_today_photo', JSON.stringify(photoObj)); } catch {}
            }
            setLoading(false);
            return;
          }
        }
      }
      const url = qStr.trim()
        ? `${API_BASE}/api/v1/public/quotations?q=${encodeURIComponent(qStr.trim())}&size=30`
        : `${API_BASE}/api/v1/public/quotations?size=30`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const items: Quotation[] = data.content || [];
        if (items.length > 0) setArchiveQuotes(items);
        if (!qStr.trim()) {
          const loc = SACRED_LOCATIONS[prefs.locIndex] || SACRED_LOCATIONS[0];
          const todayRes = await fetch(
            `${API_BASE}/api/v1/public/curated-today?lat=${loc.lat}&lon=${loc.lon}&tz=${encodeURIComponent(loc.tz)}`
          );
          if (todayRes.ok) {
            const todayData = await todayRes.json();
            if (todayData.quotation || items[0]) {
              setTodayQuote(todayData.quotation || items[0]);
            }
            if (todayData.photo) {
              setTodayPhoto(todayData.photo);
            }
            setObservanceNote(todayData.observanceNote || null);
            if (todayData.gayatriTimings) {
              setTimings(todayData.gayatriTimings);
            }
          } else if (items[0]) {
            setTodayQuote(items[0]);
          }
        }
      }
    } catch {
      if (!todayQuote && savedQuotes.length > 0) {
        setTodayQuote(savedQuotes[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadGayatri = async (idx: number) => {
    const loc = SACRED_LOCATIONS[idx];
    try {
      const res = await fetch(`${API_BASE}/api/v1/public/gayatri?lat=${loc.lat}&lon=${loc.lon}&tz=${encodeURIComponent(loc.tz)}`);
      if (res.ok) {
        setTimings(await res.json());
      }
    } catch {
      setTimings(null);
    }
  };

  useEffect(() => {
    loadTodayAndArchive();
    loadGayatri(prefs.locIndex);
  }, []);

  const isSaved = (id: string) => savedQuotes.some((q) => q.id === id);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '12px' }}>
      <div style={{
        width: '100%',
        height: '100dvh',
        background: activePalette.bg,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Top Header */}
        <header style={{
          background: activePalette.accent,
          color: '#FAF6EE',
          padding: '15px 18px 13px',
          textAlign: 'center',
          borderBottom: '2px solid #B68D40',
          position: 'relative'
        }}>
          <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '20px', fontWeight: 600, letterSpacing: '1px' }}>
            SRILA SRIPADA VANI
          </div>
          <div style={{ fontSize: '10px', color: '#E9C46A', marginTop: '2px', letterSpacing: '0.3px', fontWeight: 600 }}>
            His Divine Grace Bhaktisvarupa Damodara Swami (Dr. T. D. Singh)
          </div>
          <button
            onClick={() => window.location.reload()}
            title="Refresh"
            style={{ position: 'absolute', right: '14px', top: '18px', background: 'transparent', border: 'none', color: '#FAF6EE', cursor: 'pointer' }}
          >
            <RefreshCw size={18} />
          </button>
        </header>

        <main style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
          <TabErrorBoundary onReset={() => setTab('today')}>
          {/* Vaiṣṇava Tithi & Town Strip */}
          {panchang && (
            <div style={{
              background: '#FFFFFF',
              border: '1px solid rgba(182, 141, 64, 0.4)',
              borderRadius: '12px',
              padding: '8px 12px',
              marginBottom: '12px',
              fontSize: '11px',
              color: activePalette.accent,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span><strong>{panchang.tithi}</strong> - {panchang.paksha.split(' ')[0]}</span>
              <span>{panchang.vaishnavaMonth} - {panchang.gaurabdaYear}</span>
            </div>
          )}

          {/* TAB 1: TODAY */}
          {tab === 'today' && (
            loading && !todayQuote ? (
              <div style={{ textAlign: 'center', padding: '40px', color: activePalette.accent }}>Loading Sripada Vani...</div>
            ) : !todayQuote ? (
              <div style={cardStyle}>
                <h3 style={{ fontFamily: "'Noto Serif', serif", color: activePalette.accent, marginTop: 0 }}>No Published Quotation Yet</h3>
                <p style={{ fontSize: '14px', color: '#5A635E', lineHeight: 1.5 }}>
                  Publish a verified quotation in the Admin CMS (<code>http://localhost:5173</code>) and tap refresh.
                </p>
              </div>
            ) : (
              <div>
                {observanceNote && (
                  <div style={{
                    background: '#F3E7CC',
                    border: '1px solid #B68D40',
                    color: activePalette.accent,
                    borderRadius: '12px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    textAlign: 'center',
                    marginBottom: '12px'
                  }}>
                    {observanceNote}
                  </div>
                )}

                {todayPhoto && (
                  <div style={{ ...cardStyle, padding: 0, overflow: 'hidden', marginBottom: '12px' }}>
                    <div style={{ width: '100%', height: '240px', overflow: 'hidden' }}>
                      <img
                        src={todayPhoto.imageUrl}
                        alt={todayPhoto.caption}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center 25%',
                          transform: todayPhoto.imageUrl.includes('maharaj-quote-of-the-day') ? 'scale(1.65)' : 'none',
                          transformOrigin: 'center 32%',
                          display: 'block',
                        }}
                      />
                    </div>
                    <div style={{ padding: '9px 14px', background: '#FFFFFF' }}>
                      
                      <div style={{ fontSize: '11px', color: '#6E7772' }}>
                        {todayPhoto.locationTaken ? `${todayPhoto.locationTaken} - ` : ''}{todayPhoto.attributionText}
                      </div>
                    </div>
                  </div>
                )}

                <div style={cardStyle}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {todayQuote.audioUrl && (
                        <button onClick={toggleVoiceClip} style={iconBtnStyle} title="Hear in Maharaj's Voice">
                          {isPlaying ? <Pause size={17} color={activePalette.accent} /> : <Volume2 size={17} color={activePalette.accent} />}
                        </button>
                      )}
                      <button onClick={() => toggleSave(todayQuote)} style={iconBtnStyle} title="Save Offline">
                        <Bookmark size={17} fill={isSaved(todayQuote.id) ? activePalette.accent : 'none'} color={activePalette.accent} />
                      </button>
                      <button onClick={() => copyQuote(todayQuote)} style={iconBtnStyle} title="Share / Copy">
                        {copiedId === todayQuote.id ? <Check size={17} color={activePalette.accent} /> : <Copy size={17} color={activePalette.accent} />}
                      </button>
                    </div>
                  </div>

                  <blockquote style={{
                    margin: '0 0 14px 0',
                    fontFamily: "'Noto Serif', serif",
                    fontSize: '17px',
                    lineHeight: 1.65,
                    color: '#222624'
                  }}>
                    "{todayQuote.exactQuote}”
                  </blockquote>

                  <hr style={{ border: 'none', borderTop: '1px solid #E8E0CE', margin: '14px 0' }} />

                  <div style={{ fontSize: '12px', fontWeight: 600, color: activePalette.accent }}>
                    {todayQuote.sourceTitle}
                  </div>
                  <div style={{ fontSize: '11px', color: '#5A635E', marginTop: '2px' }}>
                    {todayQuote.sourceInstitution}
                    {todayQuote.locationRecorded ? ` - ${todayQuote.locationRecorded}` : ''}
                    {todayQuote.recordedDate ? ` - ${todayQuote.recordedDate}` : ''}
                  </div>
                </div>

                {/* Compact Gāyatrī Times Strip on Today screen when enabled */}
                {prefs.showGayatriOnToday && timings && (
                  <div style={{ ...cardStyle, marginTop: '12px', padding: '12px 14px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: activePalette.accent, marginBottom: '6px' }}>
                      GAYATRI TIMES - {SACRED_LOCATIONS[prefs.locIndex].name.toUpperCase()}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', fontSize: '11px', textAlign: 'center' }}>
                      <div style={{ background: activePalette.bg, padding: '6px', borderRadius: '8px' }}>
                        <div style={{ color: '#5A635E' }}>Prātaḥ</div>
                        <strong>{toAmPm(timings.sunrise)}</strong>
                      </div>
                      <div style={{ background: activePalette.bg, padding: '6px', borderRadius: '8px' }}>
                        <div style={{ color: '#5A635E' }}>Madhyāhna</div>
                        <strong>{toAmPm(timings.solarNoon)}</strong>
                      </div>
                      <div style={{ background: activePalette.bg, padding: '6px', borderRadius: '8px' }}>
                        <div style={{ color: '#5A635E' }}>Sāyaṁ</div>
                        <strong>{toAmPm(timings.sunset)}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          )}

          {/* TAB 2: MIDNIGHT WALLPAPER PREVIEW & EXPORT */}
          {tab === 'wallpaper' && (
            <div>
              <h3 style={{ fontFamily: "'Noto Serif', serif", color: activePalette.accent, marginTop: 0, fontSize: '16px' }}>
                Daily Lock &amp; Home Screen Wallpaper
              </h3>
              <p style={{ fontSize: '12px', color: '#5A635E', marginTop: 0 }}>
                Refreshes automatically at midnight with today's photograph and quotation.
              </p>

              {/* Phone Lock-Screen Mockup Preview */}
              <div style={{
                background: activePalette.bg,
                border: `3px solid ${activePalette.accent}`,
                borderRadius: '24px',
                padding: '18px 14px',
                textAlign: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                marginBottom: '14px'
              }}>
                <div style={{ fontSize: '11px', color: '#5A635E', marginBottom: '12px' }}>
                  {panchang ? `${panchang.tithi} - ${panchang.vaishnavaMonth}` : 'Midnight Auto-Sync'}
                </div>

                {todayPhoto && (
                  <div style={{ width: '100%', height: '170px', overflow: 'hidden', borderRadius: '14px', marginBottom: '12px' }}>
                    <img
                      src={todayPhoto.imageUrl}
                      alt={todayPhoto.caption}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center 25%',
                        transform: todayPhoto.imageUrl.includes('maharaj-quote-of-the-day') ? 'scale(1.65)' : 'none',
                        transformOrigin: 'center 32%',
                        display: 'block',
                      }}
                    />
                  </div>
                )}

                <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '13px', lineHeight: 1.5, color: '#222624', marginBottom: '8px' }}>
                  {todayQuote ? `"${todayQuote.exactQuote}”` : 'Publish a quotation to preview wallpaper'}
                </div>
                <div style={{ fontSize: '10px', fontWeight: 700, color: activePalette.accent }}>
                  His Divine Grace Bhaktisvarupa Damodara Swami Maharaj
                </div>
              </div>

              <button
                onClick={() => downloadWallpaperPng(true)}
                style={{
                  width: '100%',
                  marginTop: '14px',
                  marginBottom: '8px',
                  padding: '11px',
                  background: activePalette.accent,
                  color: '#FAF6EE',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Smartphone size={16} /> Set as Phone Wallpaper
              </button>
              {wallpaperStatus && (
                <div style={{ marginBottom: '8px', fontSize: '12px', textAlign: 'center', color: activePalette.accent, fontWeight: 600 }}>
                  {wallpaperStatus}
                </div>
              )}

              <button
                onClick={() => downloadWallpaperPng(false)}
                style={{
                  width: '100%',
                  padding: '11px',
                  background: activePalette.accent,
                  color: '#FAF6EE',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Download size={16} /> Download HD Wallpaper (1080x2400)
              </button>
            </div>
          )}

          {/* TAB 3: ARCHIVE */}
          {tab === 'archive' && (
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadTodayAndArchive(searchQuery)}
                  placeholder="Search verified teachings..."
                  style={{ flex: 1, padding: '10px 12px', borderRadius: '12px', border: '1px solid #CFC7B6', background: '#FFFFFF', fontSize: '13px' }}
                />
                <button
                  onClick={() => loadTodayAndArchive(searchQuery)}
                  style={{ background: activePalette.accent, color: '#FAF6EE', border: 'none', borderRadius: '12px', padding: '0 14px', cursor: 'pointer' }}
                >
                  <Search size={17} />
                </button>
              </div>
              {archiveQuotes.map((q) => (
                <div key={q.id} style={{ ...cardStyle, marginBottom: '10px', padding: '14px' }}>
                  <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '14px', lineHeight: 1.55, marginBottom: '8px' }}>
                    "{q.exactQuote}”
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: activePalette.accent }}>{q.sourceTitle}</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => toggleSave(q)} style={iconBtnStyle}>
                        <Bookmark size={15} fill={isSaved(q.id) ? activePalette.accent : 'none'} color={activePalette.accent} />
                      </button>
                      <button onClick={() => copyQuote(q)} style={iconBtnStyle}>
                        {copiedId === q.id ? <Check size={15} color={activePalette.accent} /> : <Copy size={15} color={activePalette.accent} />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3B: VAI??AVA SONGS & BHAJANS */}
          {tab === 'bhajans' && (() => {
            const activeSong = selectedSongId ? VAISHNAVA_SONGS.find((s) => s.id === selectedSongId) : null;
            if (activeSong) {
              return (
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedSongId(null)}
                    style={{
                      background: 'transparent',
                      border: `1px solid ${activePalette.accent}`,
                      color: activePalette.accent,
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginBottom: '12px',
                    }}
                  >
                    &lt; Back to Songs
                  </button>
                  <div style={{ ...cardStyle, padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontFamily: "'Noto Serif', serif", fontSize: '17px', fontWeight: 700, color: activePalette.accent }}>{activeSong.title}</span>
                      <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: activePalette.bg, color: activePalette.accent }}>{activeSong.category}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#5A635E', marginBottom: '14px' }}>{activeSong.author}</div>
                    {activeSong.verses.map((v, idx) => (
                      <div key={idx} style={{ marginBottom: idx < activeSong.verses.length - 1 ? '14px' : 0, paddingTop: idx > 0 ? '12px' : 0, borderTop: idx > 0 ? '1px solid #F2ECE0' : 'none' }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: activePalette.accent, marginBottom: '4px' }}>Verse {idx + 1}</div>
                        <pre style={{ margin: '0 0 8px 0', fontFamily: "'Noto Serif', serif", fontSize: '14px', lineHeight: 1.55, whiteSpace: 'pre-wrap', color: '#222624' }}>{v.sanskrit}</pre>
                        <div style={{ fontSize: '13px', lineHeight: 1.55, color: '#5A635E' }}>{v.translation}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <div>
                <input
                  value={songSearch}
                  onChange={(e) => setSongSearch(e.target.value)}
                  placeholder="Search Vaishnava songs & bhajans..."
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '12px', border: '1px solid #CFC7B6', background: '#FFFFFF', fontSize: '13px', marginBottom: '8px' }}
                />
                <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', marginBottom: '12px', paddingBottom: '4px' }}>
                  {['All', 'Arati', 'Pranama', 'Bhajana', 'Siksastakam'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSongCategory(cat)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '999px',
                        border: `1px solid ${activePalette.accent}`,
                        background: songCategory === cat ? activePalette.accent : '#FFFFFF',
                        color: songCategory === cat ? '#FFFFFF' : activePalette.accent,
                        fontSize: '11px',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        cursor: 'pointer'
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {VAISHNAVA_SONGS.filter(
                  (s) =>
                    (songCategory === 'All' || s.category === songCategory) &&
                    (!songSearch.trim() ||
                      s.title.toLowerCase().includes(songSearch.toLowerCase()) ||
                      s.author.toLowerCase().includes(songSearch.toLowerCase()))
                ).map((song) => (
                  <div
                    key={song.id}
                    onClick={() => setSelectedSongId(song.id)}
                    style={{ ...cardStyle, marginBottom: '10px', padding: '14px', cursor: 'pointer' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontFamily: "'Noto Serif', serif", fontSize: '15px', fontWeight: 700, color: activePalette.accent }}>{song.title}</span>
                      <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: activePalette.bg, color: activePalette.accent }}>{song.category}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#5A635E' }}>{song.author}</div>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* TAB 4: HOLY DAYS & GAYATRI */}
          {tab === 'panchang' && (
            <div>
              {panchang && (
                <div style={{ ...cardStyle, marginBottom: '12px' }}>
                  <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '15px', fontWeight: 600, color: activePalette.accent, marginBottom: '8px' }}>
                    Gaudiya Vaishnava Panchanga
                  </div>
                  <TimingRow label="Pakṣa" value={panchang.paksha} accent={activePalette.accent} />
                  <TimingRow label="Tithi" value={panchang.tithi} accent={activePalette.accent} />
                  <TimingRow label="Vaiṣṇava Month" value={panchang.vaishnavaMonth} accent={activePalette.accent} />
                  <TimingRow label="Gaurabda Year" value={panchang.gaurabdaYear} accent={activePalette.accent} />
                  {panchang.isEkadashi && panchang.paranaWindow && (
                    <TimingRow label="Ekadasi Parana (Break Fast)" value={panchang.paranaWindow} accent={activePalette.accent} />
                  )}
                </div>
              )}

              {timings && (
                <div style={cardStyle}>
                  <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '15px', fontWeight: 600, color: activePalette.accent, marginBottom: '8px' }}>
                    Gayatri Windows ({SACRED_LOCATIONS[prefs.locIndex].name})
                  </div>
                  <TimingRow label="Brahma Muhurta" value={toAmPm(timings.brahmaMuhurtaStart)} accent={activePalette.accent} />
                  <TimingRow label="Prātaḥ Sandhyā" value={formatWindowAmPm(timings.pratahSandhyaWindow)} accent={activePalette.accent} />
                  <TimingRow label="Madhyāhna Sandhyā" value={formatWindowAmPm(timings.madhyahnaSandhyaWindow)} accent={activePalette.accent} />
                  <TimingRow label="Sāyaṁ Sandhyā" value={formatWindowAmPm(timings.sayamSandhyaWindow)} accent={activePalette.accent} />
                </div>
              )}

              <div style={{ ...cardStyle }}>
                  {(() => {
                    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                    const mName = monthNames[calendarMonthIdx];
                    const mShort = shortMonths[calendarMonthIdx];
                    const daysInMonth = new Date(calendarYear, calendarMonthIdx + 1, 0).getDate();
                    const firstDow = (new Date(calendarYear, calendarMonthIdx, 1).getDay() + 6) % 7;
                    const loc = prefs.customLocation ?? SACRED_LOCATIONS[prefs.locIndex];
                    const monthEvents = calendarYear === 2027 ? ISKCON_2027_FESTIVALS.filter((f) => f.month === mShort) : [];
                    const getDayEvents = (d: number) => {
                      if (calendarYear === 2027) {
                        return monthEvents.filter((f) => f.date.includes(`${mName} ${d},`));
                      }
                      const dpCheck = computeDayPanchang(calendarYear, calendarMonthIdx, d, loc.lat, loc.lon);
                      if (dpCheck.tithi === 'Ekādaśī') {
                        return [{
                          title: 'Ekadasi (Fast from grains & beans)',
                          date: `${mName} ${d}, ${calendarYear}`,
                          tithi: `${dpCheck.paksha}, ${dpCheck.tithi}`,
                          month: mShort,
                          category: 'Ekadashi' as const,
                        }];
                      }
                      return [];
                    };

                    if (selectedCalendarDay !== null) {
                      const dayEvents = getDayEvents(selectedCalendarDay);
                      const dowLabel = new Date(calendarYear, calendarMonthIdx, selectedCalendarDay).toLocaleDateString('en-US', { weekday: 'long' });
                      const dp = computeDayPanchang(calendarYear, calendarMonthIdx, selectedCalendarDay, loc.lat, loc.lon);
                      return (
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedCalendarDay(null)}
                            style={{ background: 'none', border: 'none', color: activePalette.accent, fontWeight: 700, fontSize: '12px', cursor: 'pointer', padding: 0, marginBottom: '10px' }}
                          >
                            &lt; Back to {mName} {calendarYear}
                          </button>
                          <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '17px', fontWeight: 700, color: '#8C1D18', marginBottom: '4px' }}>
                            {selectedCalendarDay} {mName} {calendarYear}, {dowLabel}
                          </div>
                          <div style={{ fontSize: '12px', color: '#6E7772', marginBottom: '12px' }}>
                            Gaurabda {calendarYear - 1486} • {loc.name}
                          </div>
                          <div style={{ marginBottom: '12px', borderTop: '1px solid #EFECE3', paddingTop: '6px' }}>
                            <TimingRow label="Pakṣa" value={dp.paksha} accent={activePalette.accent} />
                            <TimingRow label="Tithi" value={dp.tithi} accent={activePalette.accent} />
                            <TimingRow label="Nakṣatra" value={dp.nakshatra} accent={activePalette.accent} />
                            <TimingRow label="Brahma Muhurta" value={dp.brahmaMuhurta} accent={activePalette.accent} />
                            <TimingRow label="Sunrise" value={dp.sunrise} accent={activePalette.accent} />
                            <TimingRow label="Noon" value={dp.noon} accent={activePalette.accent} />
                            <TimingRow label="Sunset" value={dp.sunset} accent={activePalette.accent} />
                          </div>
                          {dayEvents.length > 0 ? (
                            dayEvents.map((ev, i) => (
                              <div key={i} style={{ background: ev.category === 'Ekadashi' ? '#FDF3DC' : '#8C1D18', color: ev.category === 'Ekadashi' ? '#5C3A00' : '#FFFFFF', borderRadius: '12px', padding: '12px 14px', marginBottom: '10px' }}>
                                <div style={{ fontSize: '14px', fontWeight: 700 }}>{ev.title}</div>
                                <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '3px' }}>{ev.tithi} • {ev.category}</div>
                                {ev.category === 'Ekadashi' && (
                                  <div style={{ fontSize: '11px', marginTop: '6px', fontWeight: 600 }}>
                                    Parana ({loc.name}): {dp.sunrise} – 10:15 am (next morning)
                                  </div>
                                )}
                              </div>
                            ))
                          ) : (
                            <div style={{ fontSize: '12px', color: '#6E7772', padding: '6px 0' }}>No major Vaiṣṇava festival listed on this date.</div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <button
                            type="button"
                            onClick={() => {
                              if (calendarMonthIdx === 0) {
                                setCalendarYear((y) => y - 1);
                                setCalendarMonthIdx(11);
                              } else {
                                setCalendarMonthIdx((i) => i - 1);
                              }
                              setSelectedCalendarDay(null);
                            }}
                            style={{ padding: '4px 10px', borderRadius: '8px', border: '1px solid #D5CCBE', background: '#FAF8F4', cursor: 'pointer', fontWeight: 700 }}
                          >
                            &lt;
                          </button>
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '15px', fontWeight: 700, color: '#8C1D18' }}>
                              {mName.toUpperCase()} {calendarYear}
                            </div>
                            <div style={{ fontSize: '11px', color: '#6E7772' }}>Gaurabda {calendarYear - 1486}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (calendarMonthIdx === 11) {
                                setCalendarYear((y) => y + 1);
                                setCalendarMonthIdx(0);
                              } else {
                                setCalendarMonthIdx((i) => i + 1);
                              }
                              setSelectedCalendarDay(null);
                            }}
                            style={{ padding: '4px 10px', borderRadius: '8px', border: '1px solid #D5CCBE', background: '#FAF8F4', cursor: 'pointer', fontWeight: 700 }}
                          >
                            &gt;
                          </button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontSize: '11px', fontWeight: 700, color: '#8C1D18', paddingBottom: '6px', borderBottom: '1px solid #E5DEC9' }}>
                          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginTop: '4px' }}>
                          {Array.from({ length: firstDow }).map((_, idx) => <div key={`empty-${idx}`} style={{ height: '42px' }} />)}
                          {Array.from({ length: daysInMonth }).map((_, idx) => {
                            const day = idx + 1;
                            const evs = getDayEvents(day);
                            const hasEkadashi = evs.some((e) => e.category === 'Ekadashi');
                            const hasLord = evs.some((e) => e.category === 'Lord');
                            const hasAcharya = evs.some((e) => e.category === 'Acharya');
                            const hasFest = evs.length > 0;
                            return (
                              <button
                                key={day}
                                type="button"
                                onClick={() => setSelectedCalendarDay(day)}
                                style={{
                                  height: '42px',
                                  border: '1px solid #F0EAE0',
                                  borderRadius: '8px',
                                  background: hasEkadashi ? '#FDF3DC' : hasLord ? '#FBEAEA' : '#FFFFFF',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  padding: 0
                                }}
                              >
                                <span style={{ fontSize: '12px', fontWeight: hasFest ? 700 : 500, color: '#222624' }}>{day}</span>
                                {hasFest && (
                                  <span style={{
                                    width: '7px',
                                    height: '7px',
                                    borderRadius: '50%',
                                    marginTop: '2px',
                                    background: hasEkadashi ? '#D97706' : hasLord ? '#B91C1C' : hasAcharya ? '#15803D' : '#6B7280'
                                  }} />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '10px', fontSize: '10px', color: '#6E7772' }}>
                          <span><span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#D97706', marginRight: '4px' }} />Ekadasi</span>
                          <span><span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#B91C1C', marginRight: '4px' }} />Lord</span>
                          <span><span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#15803D', marginRight: '4px' }} />Ācārya</span>
                          <span><span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#6B7280', marginRight: '4px' }} />Festival</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div style={{ ...cardStyle }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: activePalette.accent, marginBottom: '4px' }}>
                    Gaudiya Vaishnava &amp; Traditional Panchangam
                  </div>
                  <div style={{ fontSize: '11px', color: '#5A635E', lineHeight: 1.55 }}>
                    Dates follow the <strong>Gauḍīya Vaiṣṇava (Gaurābda 540–541)</strong> calendar. Traditional Pañcāṅgam (Śrī Sampradāya / Smārta) Ekādaśī fasting dates may occasionally differ by one day based on sunrise tithi rules.
                  </div>
                </div>

            </div>
          )}

          {/* TAB 5: SETTINGS & SAVED */}
          {tab === 'settings' && (
            <div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: '#7D6E5D', marginBottom: '6px', paddingLeft: '4px' }}>
                    WHERE THE QUOTE GOES
                  </div>
                  <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #EFEAE0' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#2C241E' }}>Lock screen</div>
                        <div style={{ fontSize: '12px', color: '#7D6E5D', marginTop: '2px' }}>Today’s quote when the phone is locked</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const lockOn = prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'lock';
                          const homeOn = prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'home';
                          const next = !lockOn ? (homeOn ? 'both' : 'lock') : (homeOn ? 'home' : 'lock');
                          updatePrefs({ wallpaperTarget: next });
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '999px',
                          border: `1.5px solid ${activePalette.accent}`,
                          background: (prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'lock') ? activePalette.accent : '#FFFFFF',
                          color: (prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'lock') ? '#FFFFFF' : activePalette.accent,
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {(prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'lock') ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#2C241E' }}>Home screen</div>
                        <div style={{ fontSize: '12px', color: '#7D6E5D', marginTop: '2px' }}>Today’s quote behind your apps, refreshed at midnight</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const lockOn = prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'lock';
                          const homeOn = prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'home';
                          const next = !homeOn ? (lockOn ? 'both' : 'home') : (lockOn ? 'lock' : 'home');
                          updatePrefs({ wallpaperTarget: next });
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '999px',
                          border: `1.5px solid ${activePalette.accent}`,
                          background: (prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'home') ? activePalette.accent : '#FFFFFF',
                          color: (prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'home') ? '#FFFFFF' : activePalette.accent,
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {(prefs.wallpaperTarget === 'both' || prefs.wallpaperTarget === 'home') ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: '#7D6E5D', marginBottom: '6px', paddingLeft: '4px' }}>
                    LOCATION &amp; GAYATRI
                  </div>
                  <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #EFEAE0' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#2C241E' }}>Show Gayatri times</div>
                        <div style={{ fontSize: '12px', color: '#7D6E5D', marginTop: '2px' }}>Prātaḥ, Madhyāhna &amp; Sāyaṁ windows on Today</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updatePrefs({ showGayatriOnToday: !prefs.showGayatriOnToday })}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '999px',
                          border: `1.5px solid ${activePalette.accent}`,
                          background: prefs.showGayatriOnToday ? activePalette.accent : '#FFFFFF',
                          color: prefs.showGayatriOnToday ? '#FFFFFF' : activePalette.accent,
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {prefs.showGayatriOnToday ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #EFEAE0' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#2C241E' }}>Gayatri Reminders</div>
                        <div style={{ fontSize: '12px', color: '#7D6E5D', marginTop: '2px' }}>Daily notifications for Prātaḥ, Madhyāhna &amp; Sāyaṁ</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const next = !gayatriReminders;
                          setGayatriReminders(next);
                          localStorage.setItem('sripadavani_gayatri_reminders', String(next));
                          try {
                            if (next) {
                              const p = timings?.pratahSandhyaWindow.split('-')[0].trim() || '06:10';
                              const m = timings?.madhyahnaSandhyaWindow.split('-')[0].trim() || '11:54';
                              const s = timings?.sayamSandhyaWindow.split('-')[0].trim() || '17:26';
                              await AmrtavaniWallpaper.scheduleGayatriReminders({ pratah: p, madhyahna: m, sayam: s });
                            } else {
                              await AmrtavaniWallpaper.cancelGayatriReminders();
                            }
                          } catch {
                            // Ignore in browser
                          }
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '999px',
                          border: `1.5px solid ${activePalette.accent}`,
                          background: gayatriReminders ? activePalette.accent : '#FFFFFF',
                          color: gayatriReminders ? '#FFFFFF' : activePalette.accent,
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {gayatriReminders ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #EFEAE0' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#2C241E' }}>Daily Sadhana Reminders</div>
                        <div style={{ fontSize: '12px', color: '#7D6E5D', marginTop: '2px' }}>4:25 AM Mangala Arati, 5:00 AM Japa, 6:30 AM SB, 6:30 PM BG</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const next = !sadhanaReminders;
                          setSadhanaReminders(next);
                          localStorage.setItem('sripadavani_sadhana_reminders', String(next));
                          try {
                            if (next) {
                              await AmrtavaniWallpaper.scheduleSadhanaReminders();
                            } else {
                              await AmrtavaniWallpaper.cancelSadhanaReminders();
                            }
                          } catch {
                            // Ignore in browser
                          }
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '999px',
                          border: `1.5px solid ${activePalette.accent}`,
                          background: sadhanaReminders ? activePalette.accent : '#FFFFFF',
                          color: sadhanaReminders ? '#FFFFFF' : activePalette.accent,
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {sadhanaReminders ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #EFEAE0' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#2C241E' }}>4:18 AM Morning Mantra</div>
                        <div style={{ fontSize: '12px', color: '#7D6E5D', marginTop: '2px' }}>Daily Govindam Adi Purusam wake-up alarm</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const next = !govindamAlarm;
                          setGovindamAlarm(next);
                          localStorage.setItem('sripadavani_govindam_418', String(next));
                          try {
                            if (next) {
                              await AmrtavaniWallpaper.scheduleGovindamAlarm();
                            } else {
                              await AmrtavaniWallpaper.cancelGovindamAlarm();
                            }
                          } catch {
                            // Ignore in browser
                          }
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '999px',
                          border: `1.5px solid ${activePalette.accent}`,
                          background: govindamAlarm ? activePalette.accent : '#FFFFFF',
                          color: govindamAlarm ? '#FFFFFF' : activePalette.accent,
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {govindamAlarm ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <div style={{ padding: '14px 16px' }}>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#2C241E', marginBottom: '4px' }}>Current City</div>
                      <div style={{ fontSize: '13px', color: '#5A635E', marginBottom: '10px' }}>
                        {prefs.customLocation ? prefs.customLocation.name : 'Detecting your current location...'}
                      </div>
                      <button
                        type="button"
                        onClick={detectCurrentCity}
                        style={{
                          width: '100%',
                          padding: '9px',
                          borderRadius: '10px',
                          border: `1px solid ${activePalette.accent}`,
                          background: '#FFFFFF',
                          color: activePalette.accent,
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Update Current Location (GPS)
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', color: '#7D6E5D', marginBottom: '6px', paddingLeft: '4px' }}>
                    GENTLE COLOUR
                  </div>
                  <div style={{ ...cardStyle, marginBottom: 0 }}>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: prefs.colorMode === 'locked' ? '10px' : 0 }}>
                      <button
                        type="button"
                        onClick={() => updatePrefs({ colorMode: 'daily' })}
                        style={{
                          flex: 1,
                          padding: '8px',
                          borderRadius: '10px',
                          border: `1px solid ${activePalette.accent}`,
                          background: prefs.colorMode === 'daily' ? activePalette.accent : '#FFFFFF',
                          color: prefs.colorMode === 'daily' ? '#FFFFFF' : activePalette.accent,
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        New Colour Daily
                      </button>
                      <button
                        type="button"
                        onClick={() => updatePrefs({ colorMode: 'locked' })}
                        style={{
                          flex: 1,
                          padding: '8px',
                          borderRadius: '10px',
                          border: `1px solid ${activePalette.accent}`,
                          background: prefs.colorMode === 'locked' ? activePalette.accent : '#FFFFFF',
                          color: prefs.colorMode === 'locked' ? '#FFFFFF' : activePalette.accent,
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        One Favourite Colour
                      </button>
                    </div>

                {prefs.colorMode === 'locked' && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {GENTLE_PALETTES.map((pal, i) => (
                      <button
                        key={pal.name}
                        type="button"
                        title={pal.name}
                        onClick={() => updatePrefs({ lockedPaletteIndex: i })}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: pal.accent,
                          border: prefs.lockedPaletteIndex === i ? '3px solid #B68D40' : '1px solid #CCC',
                          cursor: 'pointer'
                        }}
                      />
                    ))}
                  </div>
                )}
                  </div>
                </div>
              </div>

              <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '14px', fontWeight: 600, color: activePalette.accent, marginBottom: '8px' }}>
                Saved Offline ({savedQuotes.length})
              </div>
              {savedQuotes.map((q) => (
                <div key={q.id} style={{ ...cardStyle, marginBottom: '8px', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontFamily: "'Noto Serif', serif" }}>"{q.exactQuote.slice(0, 65)}...”</span>
                  <button onClick={() => toggleSave(q)} style={iconBtnStyle}>
                    <Trash2 size={14} color="#A51D24" />
                  </button>
                </div>
              ))}
            </div>
          )}
          </TabErrorBoundary>
        </main>

        {/* 6-Tab Bottom Navigation */}
        <nav style={{
          background: '#FFFFFF',
          borderTop: '1px solid #E5DEC9',
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          padding: '8px 2px calc(8px + env(safe-area-inset-bottom))'
        }}>
          <NavBtn active={tab === 'today'} accent={activePalette.accent} onClick={() => setTab('today')} icon={<Sun size={18} />} label="Today" />
          <NavBtn active={tab === 'wallpaper'} accent={activePalette.accent} onClick={() => setTab('wallpaper')} icon={<Smartphone size={18} />} label="Wallpaper" />
          <NavBtn active={tab === 'bhajans'} accent={activePalette.accent} onClick={() => setTab('bhajans')} icon={<Music size={18} />} label="Songs" />
          <NavBtn active={tab === 'panchang'} accent={activePalette.accent} onClick={() => setTab('panchang')} icon={<Clock size={18} />} label="Holy Days" />
          <NavBtn active={tab === 'settings'} accent={activePalette.accent} onClick={() => setTab('settings')} icon={<Settings size={18} />} label="Settings" />
        </nav>
      </div>
    </div>
  );
}

function TimingRow({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #F2ECE0', fontSize: '12px' }}>
      <span style={{ color: '#222624' }}>{label}</span>
      <span style={{ fontWeight: 700, color: accent }}>{value}</span>
    </div>
  );
}

function NavBtn({ active, accent, onClick, icon, label }: { active: boolean; accent: string; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent',
        border: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '3px',
        color: active ? accent : '#6E7772',
        fontWeight: active ? 700 : 500,
        fontSize: '10px',
        cursor: 'pointer',
        padding: '6px 0',
        minHeight: '48px',
        justifyContent: 'center',
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent'
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: '16px',
  padding: '16px',
  border: '1px solid rgba(182, 141, 64, 0.35)',
  boxShadow: '0 4px 12px rgba(27, 67, 50, 0.05)',
};

const iconBtnStyle: React.CSSProperties = {
  background: '#FAF6EE',
  border: '1px solid #E5DEC9',
  borderRadius: '8px',
  padding: '5px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};