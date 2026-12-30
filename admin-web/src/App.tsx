import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, CheckCircle2, FileText, History, Image as ImageIcon, LogOut, ShieldCheck, Upload } from 'lucide-react';
import { api, ArchivalSource, clearSession, getStoredSession, LoginResponse, PhotoAssetItem, QuotationItem, saveSession } from './api/client';
import { DiacriticBar } from './components/DiacriticBar';

const WORKFLOW_STEPS = ['DRAFT', 'RESEARCH', 'SOURCE_VERIFICATION', 'REVIEW', 'APPROVED', 'PUBLISHED'];

export function App() {
  const [session, setSession] = useState<LoginResponse | null>(() => getStoredSession());
  const [email, setEmail] = useState('admin@amrtavani.org');
  const [password, setPassword] = useState('AmrtavaniDev2026!');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'sources' | 'quotations' | 'schedule' | 'audit'>('sources');
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [sources, setSources] = useState<ArchivalSource[]>([]);
  const [quotations, setQuotations] = useState<QuotationItem[]>([]);
  const [photos, setPhotos] = useState<PhotoAssetItem[]>([]);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: number; entityType: string; action: string; previousState?: string; newState?: string; notes?: string; createdAt: string }>>([]);

  // Source Form
  const [srcTitle, setSrcTitle] = useState('');
  const [srcType, setSrcType] = useState('LECTURE_AUDIO');
  const [srcInstitution, setSrcInstitution] = useState('Bhaktivedanta Institute');
  const [srcRef, setSrcRef] = useState('');
  const [srcDate, setSrcDate] = useState('');
  const [srcLocation, setSrcLocation] = useState('');
  const [srcRights, setSrcRights] = useState('INSTITUTIONAL_PERMISSION_GRANTED');
  const [srcAttribution, setSrcAttribution] = useState('Courtesy of Bhaktivedanta Institute Archives');

  // Quotation Form
  const [selectedSourceId, setSelectedSourceId] = useState('');
  const [quoteText, setQuoteText] = useState('');
  const [quoteLang, setQuoteLang] = useState('en');
  const [quoteTranslation, setQuoteTranslation] = useState('');
  const [quoteContext, setQuoteContext] = useState('');
  const [quotePage, setQuotePage] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | ''>('');
  const [audioEdits, setAudioEdits] = useState<
    Record<string, { audioUrl: string; clipStartSec: string; clipEndSec: string; uploading?: boolean; saving?: boolean }>
  >({});

  // Photo & Schedule Form
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoLocation, setPhotoLocation] = useState('');
  const [photoDate, setPhotoDate] = useState('');
  const [photoRights, setPhotoRights] = useState('INSTITUTIONAL_PERMISSION_GRANTED');
  const [photoAttribution, setPhotoAttribution] = useState('Courtesy of Bhaktivedanta Institute Archives');

  const [scheduleDate, setScheduleDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [schedQuotationId, setSchedQuotationId] = useState('');
  const [schedPhotoId, setSchedPhotoId] = useState('');
  const [observanceNote, setObservanceNote] = useState('');

  useEffect(() => {
    if (session) {
      api.getCategories().then(setCategories).catch(() => {});
      api.getPhotos().then(setPhotos).catch(() => {});
    }
  }, [session]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.login(email, password);
      saveSession(res);
      setSession(res);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleCreateSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    try {
      const created = await api.createSource({
        title: srcTitle,
        sourceType: srcType,
        institution: srcInstitution,
        archiveReference: srcRef || undefined,
        recordedOrPublishedDate: srcDate || undefined,
        locationRecorded: srcLocation || undefined,
        languageCode: 'en',
        rightsStatus: srcRights,
        attributionText: srcAttribution,
      });
      setSources([created, ...sources]);
      setSelectedSourceId(created.id);
      setSrcTitle('');
      setSrcRef('');
      setBanner({ type: 'ok', text: `Archival source "${created.title}" registered.` });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Error creating source' });
    }
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    try {
      const created = await api.createQuotation({
        sourceId: selectedSourceId,
        exactQuote: quoteText,
        originalLanguage: quoteLang,
        englishTranslation: quoteTranslation || null,
        contextualNote: quoteContext || null,
        pageReference: quotePage || null,
        categoryId: selectedCategoryId === '' ? null : Number(selectedCategoryId),
      });
      setQuotations([created, ...quotations]);
      setQuoteText('');
      setQuoteTranslation('');
      setQuoteContext('');
      setBanner({ type: 'ok', text: 'Quotation saved in DRAFT status.' });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Error creating quotation' });
    }
  };

  const handleAdvanceWorkflow = async (q: QuotationItem) => {
    const idx = WORKFLOW_STEPS.indexOf(q.status);
    if (idx < 0 || idx >= WORKFLOW_STEPS.length - 1) return;
    const nextStatus = WORKFLOW_STEPS[idx + 1];
    try {
      const updated = await api.transitionQuotation(q.id, nextStatus, `Advanced to ${nextStatus} via Admin CMS`);
      setQuotations(quotations.map((item) => (item.id === q.id ? updated : item)));
      if (nextStatus === 'PUBLISHED') {
        setSchedQuotationId(updated.id);
      }
      setBanner({ type: 'ok', text: `Quotation transitioned to ${nextStatus}.` });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Transition blocked' });
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setBanner(null);
    try {
      const uploaded = await api.uploadMedia(file);
      setPhotoUrl(uploaded.url);
      setBanner({ type: 'ok', text: `Uploaded "${file.name}" to local archive storage.` });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'File upload failed' });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCreatePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    try {
      const created = await api.createPhoto({
        imageUrl: photoUrl,
        caption: photoCaption,
        locationTaken: photoLocation || undefined,
        dateTaken: photoDate || undefined,
        rightsStatus: photoRights,
        attributionText: photoAttribution,
      });
      setPhotos([created, ...photos]);
      setSchedPhotoId(created.id);
      setPhotoUrl('');
      setPhotoCaption('');
      setBanner({ type: 'ok', text: 'Archival photograph registered.' });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Error registering photo' });
    }
  };

  const handleScheduleDaily = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    try {
      await api.scheduleDaily({
        scheduleDate,
        quotationId: schedQuotationId,
        photoId: schedPhotoId || undefined,
        observanceNote: observanceNote || undefined,
      });
      setBanner({ type: 'ok', text: `Daily Sripada Vani scheduled for ${scheduleDate}! Refresh the mobile preview (http://localhost:5174).` });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Error scheduling daily release' });
    }
  };

  const loadAuditLogs = async () => {
    setActiveTab('audit');
    try {
      const page = await api.getAuditLogs();
      setAuditLogs(page.content);
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Unable to load audit logs' });
    }
  };

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px' }}>
        <form onSubmit={handleLogin} style={cardStyle}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div style={{ fontFamily: "'Noto Sans Devanagari', sans-serif", fontSize: '22px', color: '#1B4332', fontWeight: 700 }}>
              SRIPADA VANI
            </div>
            <h1 style={{ fontFamily: "'Noto Serif', serif", fontSize: '22px', color: '#1B4332', margin: '4px 0' }}>
              SRIPADA VANI — Editorial CMS
            </h1>
            <p style={{ fontSize: '13px', color: '#5A635E', margin: 0 }}>
              Dedicated to His Divine Grace Bhaktisvarūpa Dāmodara Swami Maharaj
            </p>
          </div>
          {loginError && <div style={errorBoxStyle}>{loginError}</div>}
          <label style={labelStyle}>Administrator Email</label>
          <input style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label style={labelStyle}>Password</label>
          <input style={inputStyle} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" style={primaryBtnStyle}>Sign In to Archival Portal</button>
        </form>
      </div>
    );
  }

  const publishedQuotations = quotations.filter((q) => q.status === 'PUBLISHED');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        background: '#1B4332',
        color: '#FAF6EE',
        padding: '14px 28px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '2px solid #B68D40'
      }}>
        <div>
          <span style={{ fontFamily: "'Noto Sans Devanagari', sans-serif", fontWeight: 700, marginRight: '10px', color: '#E9C46A' }}>
            SRIPADA VANI
          </span>
          <span style={{ fontFamily: "'Noto Serif', serif", fontWeight: 600, letterSpacing: '0.8px' }}>
            SRIPADA VANI ARCHIVAL CMS
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px' }}>
          <span>{session.fullName} ({session.role})</span>
          <button
            onClick={() => { clearSession(); setSession(null); }}
            style={{ background: 'transparent', border: '1px solid #B68D40', color: '#FAF6EE', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </header>

      <nav style={{ background: '#FFFFFF', borderBottom: '1px solid #E5DEC9', padding: '0 28px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('sources')} style={tabBtnStyle(activeTab === 'sources')}>
          <ShieldCheck size={16} /> 1. Archival Sources
        </button>
        <button onClick={() => setActiveTab('quotations')} style={tabBtnStyle(activeTab === 'quotations')}>
          <BookOpen size={16} /> 2. Quotations &amp; Workflow
        </button>
        <button onClick={() => setActiveTab('schedule')} style={tabBtnStyle(activeTab === 'schedule')}>
          <Calendar size={16} /> 3. Daily Photo &amp; Schedule
        </button>
        <button onClick={loadAuditLogs} style={tabBtnStyle(activeTab === 'audit')}>
          <History size={16} /> 4. Audit Trail
        </button>
      </nav>

      <main style={{ maxWidth: '1040px', width: '100%', margin: '24px auto', padding: '0 20px' }}>
        {banner && (
          <div style={banner.type === 'ok' ? successBoxStyle : errorBoxStyle}>
            {banner.text}
          </div>
        )}

        {activeTab === 'sources' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <form onSubmit={handleCreateSource} style={cardStyle}>
              <h2 style={h2Style}><FileText size={18} /> Register Primary Archival Source</h2>
              <label style={labelStyle}>Source Title *</label>
              <input style={inputStyle} placeholder="e.g., Life Comes from Life — Imphal Seminar" value={srcTitle} onChange={(e) => setSrcTitle(e.target.value)} required />
              <label style={labelStyle}>Source Type *</label>
              <select style={inputStyle} value={srcType} onChange={(e) => setSrcType(e.target.value)}>
                <option value="LECTURE_AUDIO">Lecture Audio Recording</option>
                <option value="BOOK">Published Book</option>
                <option value="ARTICLE">Published Article / Paper</option>
                <option value="INTERVIEW">Recorded Interview</option>
                <option value="PHOTO_ARCHIVE">Photograph Archive</option>
              </select>
              <label style={labelStyle}>Custodian Institution *</label>
              <input style={inputStyle} value={srcInstitution} onChange={(e) => setSrcInstitution(e.target.value)} required />
              <label style={labelStyle}>Archive Reference</label>
              <input style={inputStyle} placeholder="e.g., BI-IMP-1998-10-14" value={srcRef} onChange={(e) => setSrcRef(e.target.value)} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Date</label>
                  <input style={inputStyle} type="date" value={srcDate} onChange={(e) => setSrcDate(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Location</label>
                  <input style={inputStyle} placeholder="e.g., Imphal, Manipur" value={srcLocation} onChange={(e) => setSrcLocation(e.target.value)} />
                </div>
              </div>
              <label style={labelStyle}>Rights Status *</label>
              <select style={inputStyle} value={srcRights} onChange={(e) => setSrcRights(e.target.value)}>
                <option value="INSTITUTIONAL_PERMISSION_GRANTED">Institutional Permission Granted</option>
                <option value="PUBLIC_DOMAIN">Public Domain</option>
                <option value="FAIR_USE_EXCERPT">Fair Use / Short Excerpt</option>
                <option value="PENDING_CLEARANCE">Pending Clearance</option>
                <option value="RESTRICTED_DO_NOT_PUBLISH">Restricted — Do Not Publish</option>
              </select>
              <label style={labelStyle}>Mandatory Attribution Credit *</label>
              <input style={inputStyle} value={srcAttribution} onChange={(e) => setSrcAttribution(e.target.value)} required />
              <button type="submit" style={primaryBtnStyle}>Save Archival Source</button>
            </form>

            <div style={cardStyle}>
              <h2 style={h2Style}>Registered Sources</h2>
              {sources.length === 0 ? (
                <p style={{ fontSize: '14px', color: '#5A635E' }}>No sources registered yet.</p>
              ) : (
                sources.map((s) => (
                  <div key={s.id} style={{ padding: '12px', border: '1px solid #E5DEC9', borderRadius: '10px', marginBottom: '10px', background: '#FAF6EE' }}>
                    <div style={{ fontWeight: 600, color: '#1B4332' }}>{s.title}</div>
                    <div style={{ fontSize: '12px', color: '#5A635E', marginTop: '4px' }}>{s.institution} • <strong>{s.rightsStatus}</strong></div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'quotations' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <form onSubmit={handleCreateQuotation} style={cardStyle}>
              <h2 style={h2Style}>Add Verbatim Quotation</h2>
              <DiacriticBar onInsert={(ch) => setQuoteText((prev) => prev + ch)} />
              <label style={labelStyle}>Primary Source *</label>
              <select style={inputStyle} value={selectedSourceId} onChange={(e) => setSelectedSourceId(e.target.value)} required>
                <option value="">-- Select verified source --</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>{s.title} ({s.rightsStatus})</option>
                ))}
              </select>
              <label style={labelStyle}>Exact Verbatim Quotation *</label>
              <textarea
                style={{ ...inputStyle, minHeight: '110px', fontFamily: "'Noto Serif', serif", fontSize: '15px' }}
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                required
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Topic Category</label>
                  <select style={inputStyle} value={selectedCategoryId} onChange={(e) => setSelectedCategoryId(e.target.value ? Number(e.target.value) : '')}>
                    <option value="">-- Optional --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Page / Timestamp Ref</label>
                  <input style={inputStyle} placeholder="e.g., p. 42" value={quotePage} onChange={(e) => setQuotePage(e.target.value)} />
                </div>
              </div>
              <label style={labelStyle}>Original Language</label>
              <select style={inputStyle} value={quoteLang} onChange={(e) => setQuoteLang(e.target.value)}>
                <option value="en">English (en)</option>
                <option value="sa">Sanskrit (sa)</option>
                <option value="bn">Bengali (bn)</option>
                <option value="hi">Hindi (hi)</option>
                <option value="mni">Manipuri (mni)</option>
              </select>
              {quoteLang !== 'en' && (
                <>
                  <label style={labelStyle}>Verified English Translation *</label>
                  <textarea style={{ ...inputStyle, minHeight: '70px' }} value={quoteTranslation} onChange={(e) => setQuoteTranslation(e.target.value)} required />
                </>
              )}
              <label style={labelStyle}>Contextual Note (Optional)</label>
              <input style={inputStyle} value={quoteContext} onChange={(e) => setQuoteContext(e.target.value)} />
              <button type="submit" style={primaryBtnStyle}>Create Draft Quotation</button>
            </form>

            <div style={cardStyle}>
              <h2 style={h2Style}>Editorial Approval Queue</h2>
              {quotations.length === 0 ? (
                <p style={{ fontSize: '14px', color: '#5A635E' }}>No draft quotations created yet.</p>
              ) : (
                quotations.map((q) => (
                  <div key={q.id} style={{ padding: '14px', border: '1px solid #E5DEC9', borderRadius: '10px', marginBottom: '12px', background: '#FAF6EE' }}>
                    <div style={{ fontFamily: "'Noto Serif', serif", fontSize: '15px', marginBottom: '8px' }}>“{q.exactQuote}”</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '999px', background: '#1B4332', color: '#FAF6EE' }}>
                        {q.status}
                      </span>
                      {q.status !== 'PUBLISHED' && (
                        <button
                          onClick={() => handleAdvanceWorkflow(q)}
                          style={{ background: '#B68D40', color: '#FFFFFF', border: 'none', padding: '5px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <CheckCircle2 size={14} /> Advance Stage
                        </button>
                      )}
                    </div>
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #E5DEC9', fontSize: '12px' }}>
                      <div style={{ fontWeight: 600, color: '#1B4332', marginBottom: '6px' }}>Spoken Lecture Audio Clip &amp; Trimming</div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '6px' }}>
                        <label style={{ background: '#FFFFFF', border: '1px solid #C8BFA8', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                          <Upload size={13} />
                          {audioEdits[q.id]?.uploading ? 'Uploading...' : 'Upload MP3/Audio'}
                          <input
                            type="file"
                            accept="audio/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setAudioEdits((prev) => ({
                                ...prev,
                                [q.id]: {
                                  audioUrl: prev[q.id]?.audioUrl ?? q.audioUrl ?? '',
                                  clipStartSec: prev[q.id]?.clipStartSec ?? (q.clipStartSec != null ? String(q.clipStartSec) : ''),
                                  clipEndSec: prev[q.id]?.clipEndSec ?? (q.clipEndSec != null ? String(q.clipEndSec) : ''),
                                  uploading: true,
                                },
                              }));
                              try {
                                const res = await api.uploadMedia(file);
                                setAudioEdits((prev) => ({
                                  ...prev,
                                  [q.id]: { ...prev[q.id], audioUrl: res.url, uploading: false },
                                }));
                                setBanner({ type: 'ok', text: `Audio uploaded: ${res.fileName}` });
                              } catch (err) {
                                setAudioEdits((prev) => ({
                                  ...prev,
                                  [q.id]: { ...prev[q.id], uploading: false },
                                }));
                                setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Audio upload failed' });
                              }
                            }}
                          />
                        </label>
                        <input
                          style={{ ...inputStyle, marginBottom: 0, flex: '1 1 160px', padding: '5px 8px', fontSize: '12px' }}
                          placeholder="Audio URL (/uploads/...)"
                          value={audioEdits[q.id]?.audioUrl ?? q.audioUrl ?? ''}
                          onChange={(e) =>
                            setAudioEdits((prev) => ({
                              ...prev,
                              [q.id]: {
                                audioUrl: e.target.value,
                                clipStartSec: prev[q.id]?.clipStartSec ?? (q.clipStartSec != null ? String(q.clipStartSec) : ''),
                                clipEndSec: prev[q.id]?.clipEndSec ?? (q.clipEndSec != null ? String(q.clipEndSec) : ''),
                              },
                            }))
                          }
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <label style={{ fontSize: '11px', color: '#5A635E' }}>
                          Start (s):
                          <input
                            type="number"
                            min={0}
                            style={{ ...inputStyle, marginBottom: 0, width: '72px', marginLeft: '4px', padding: '4px 6px', fontSize: '12px' }}
                            value={audioEdits[q.id]?.clipStartSec ?? (q.clipStartSec != null ? String(q.clipStartSec) : '')}
                            onChange={(e) =>
                              setAudioEdits((prev) => ({
                                ...prev,
                                [q.id]: {
                                  audioUrl: prev[q.id]?.audioUrl ?? q.audioUrl ?? '',
                                  clipStartSec: e.target.value,
                                  clipEndSec: prev[q.id]?.clipEndSec ?? (q.clipEndSec != null ? String(q.clipEndSec) : ''),
                                },
                              }))
                            }
                          />
                        </label>
                        <label style={{ fontSize: '11px', color: '#5A635E' }}>
                          End (s):
                          <input
                            type="number"
                            min={0}
                            style={{ ...inputStyle, marginBottom: 0, width: '72px', marginLeft: '4px', padding: '4px 6px', fontSize: '12px' }}
                            value={audioEdits[q.id]?.clipEndSec ?? (q.clipEndSec != null ? String(q.clipEndSec) : '')}
                            onChange={(e) =>
                              setAudioEdits((prev) => ({
                                ...prev,
                                [q.id]: {
                                  audioUrl: prev[q.id]?.audioUrl ?? q.audioUrl ?? '',
                                  clipStartSec: prev[q.id]?.clipStartSec ?? (q.clipStartSec != null ? String(q.clipStartSec) : ''),
                                  clipEndSec: e.target.value,
                                },
                              }))
                            }
                          />
                        </label>
                        <button
                          type="button"
                          disabled={audioEdits[q.id]?.saving}
                          onClick={async () => {
                            const draft = audioEdits[q.id];
                            const audioUrl = (draft?.audioUrl ?? q.audioUrl ?? '').trim();
                            const startVal = draft?.clipStartSec ?? (q.clipStartSec != null ? String(q.clipStartSec) : '');
                            const endVal = draft?.clipEndSec ?? (q.clipEndSec != null ? String(q.clipEndSec) : '');
                            const clipStartSec = startVal !== '' ? Number(startVal) : undefined;
                            const clipEndSec = endVal !== '' ? Number(endVal) : undefined;
                            setAudioEdits((prev) => ({
                              ...prev,
                              [q.id]: { audioUrl, clipStartSec: startVal, clipEndSec: endVal, saving: true },
                            }));
                            try {
                              await api.attachAudioClip(q.id, { audioUrl, clipStartSec, clipEndSec });
                              setQuotations((prev) =>
                                prev.map((item) =>
                                  item.id === q.id ? { ...item, audioUrl, clipStartSec, clipEndSec } : item
                                )
                              );
                              setBanner({ type: 'ok', text: 'Audio clip and timestamps saved.' });
                            } catch (err) {
                              setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save audio clip' });
                            } finally {
                              setAudioEdits((prev) => ({
                                ...prev,
                                [q.id]: { ...prev[q.id], saving: false },
                              }));
                            }
                          }}
                          style={{ background: '#1B4332', color: '#FAF6EE', border: 'none', padding: '5px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                        >
                          {audioEdits[q.id]?.saving ? 'Saving...' : 'Save Audio Clip'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <form onSubmit={handleCreatePhoto} style={cardStyle}>
              <h2 style={h2Style}><ImageIcon size={18} /> Register Archival Photograph</h2>

              <label style={labelStyle}>Choose Local Image File (JPG / PNG / WebP)</label>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px',
                borderRadius: '8px',
                border: '1px dashed #1B4332',
                background: '#F3EDE0',
                color: '#1B4332',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}>
                <Upload size={16} />
                {uploadingPhoto ? 'Uploading photograph...' : 'Select Photo from Computer'}
                <input type="file" accept="image/*" onChange={handleFilePick} style={{ display: 'none' }} />
              </label>

              {photoUrl && (
                <div style={{ marginTop: '10px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #E5DEC9' }}>
                  <img src={photoUrl} alt="Preview" style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', display: 'block' }} />
                </div>
              )}

              <label style={labelStyle}>Or Image Path / URL *</label>
              <input style={inputStyle} placeholder="/uploads/... or https://..." value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} required />

              <label style={labelStyle}>Verified Archival Caption *</label>
              <input style={inputStyle} placeholder="e.g., His Divine Grace Bhaktisvarūpa Dāmodara Swami Maharaj in Imphal" value={photoCaption} onChange={(e) => setPhotoCaption(e.target.value)} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Location Taken</label>
                  <input style={inputStyle} placeholder="e.g., Imphal, Manipur" value={photoLocation} onChange={(e) => setPhotoLocation(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Date Taken</label>
                  <input style={inputStyle} type="date" value={photoDate} onChange={(e) => setPhotoDate(e.target.value)} />
                </div>
              </div>
              <label style={labelStyle}>Rights Status *</label>
              <select style={inputStyle} value={photoRights} onChange={(e) => setPhotoRights(e.target.value)}>
                <option value="INSTITUTIONAL_PERMISSION_GRANTED">Institutional Permission Granted</option>
                <option value="PUBLIC_DOMAIN">Public Domain</option>
                <option value="PENDING_CLEARANCE">Pending Clearance</option>
                <option value="RESTRICTED_DO_NOT_PUBLISH">Restricted — Do Not Publish</option>
              </select>
              <label style={labelStyle}>Attribution Credit *</label>
              <input style={inputStyle} value={photoAttribution} onChange={(e) => setPhotoAttribution(e.target.value)} required />
              <button type="submit" style={primaryBtnStyle}>Save Photograph Asset</button>
            </form>

            <form onSubmit={handleScheduleDaily} style={cardStyle}>
              <h2 style={h2Style}><Calendar size={18} /> Schedule Today’s Sripada Vani</h2>
              <p style={{ fontSize: '13px', color: '#5A635E', marginTop: 0 }}>
                Pair a <strong>PUBLISHED</strong> quotation with a verified archival photograph for a specific date.
              </p>
              <label style={labelStyle}>Schedule Date *</label>
              <input style={inputStyle} type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} required />

              <label style={labelStyle}>Published Quotation *</label>
              <select style={inputStyle} value={schedQuotationId} onChange={(e) => setSchedQuotationId(e.target.value)} required>
                <option value="">-- Select a PUBLISHED quotation --</option>
                {publishedQuotations.map((q) => (
                  <option key={q.id} value={q.id}>{q.exactQuote.slice(0, 75)}...</option>
                ))}
              </select>

              <label style={labelStyle}>Archival Photograph (Optional)</label>
              <select style={inputStyle} value={schedPhotoId} onChange={(e) => setSchedPhotoId(e.target.value)}>
                <option value="">-- None / Text Only --</option>
                {photos.map((p) => (
                  <option key={p.id} value={p.id}>{p.caption} ({p.rightsStatus})</option>
                ))}
              </select>

              <label style={labelStyle}>Gauḍīya Vaiṣṇava Observance Note (Optional)</label>
              <input style={inputStyle} placeholder="e.g., Śrīla Bhaktisvarūpa Dāmodara Swami Āvirbhāva Mahotsava" value={observanceNote} onChange={(e) => setObservanceNote(e.target.value)} />

              <button type="submit" style={primaryBtnStyle}>Publish to Daily Schedule</button>
            </form>
          </div>
        )}

        {activeTab === 'audit' && (
          <div style={cardStyle}>
            <h2 style={h2Style}>Immutable Governance &amp; Publication Audit Log</h2>
            {auditLogs.length === 0 ? (
              <p style={{ fontSize: '14px', color: '#5A635E' }}>No audit entries recorded yet.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #E5DEC9', textAlign: 'left', color: '#1B4332' }}>
                    <th style={{ padding: '8px' }}>Timestamp</th>
                    <th style={{ padding: '8px' }}>Entity</th>
                    <th style={{ padding: '8px' }}>Action</th>
                    <th style={{ padding: '8px' }}>Transition</th>
                    <th style={{ padding: '8px' }}>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id} style={{ borderBottom: '1px solid #EFE9DB' }}>
                      <td style={{ padding: '8px' }}>{new Date(log.createdAt).toLocaleString()}</td>
                      <td style={{ padding: '8px' }}>{log.entityType}</td>
                      <td style={{ padding: '8px', fontWeight: 600 }}>{log.action}</td>
                      <td style={{ padding: '8px' }}>{log.previousState ? `${log.previousState} → ${log.newState}` : log.newState}</td>
                      <td style={{ padding: '8px', color: '#5A635E' }}>{log.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  padding: '24px',
  borderRadius: '14px',
  border: '1px solid rgba(182, 141, 64, 0.3)',
  boxShadow: '0 2px 10px rgba(27, 67, 50, 0.05)',
};

const h2Style: React.CSSProperties = {
  fontFamily: "'Noto Serif', serif",
  fontSize: '18px',
  color: '#1B4332',
  marginTop: 0,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 600,
  color: '#1B4332',
  marginBottom: '4px',
  marginTop: '12px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '9px 11px',
  borderRadius: '8px',
  border: '1px solid #CFC7B6',
  fontSize: '14px',
  background: '#FAF6EE',
};

const primaryBtnStyle: React.CSSProperties = {
  marginTop: '18px',
  width: '100%',
  padding: '11px',
  background: '#1B4332',
  color: '#FAF6EE',
  border: 'none',
  borderRadius: '8px',
  fontWeight: 600,
  fontSize: '14px',
  cursor: 'pointer',
};

const tabBtnStyle = (active: boolean): React.CSSProperties => ({
  background: 'transparent',
  border: 'none',
  borderBottom: active ? '3px solid #1B4332' : '3px solid transparent',
  color: active ? '#1B4332' : '#5A635E',
  fontWeight: active ? 600 : 500,
  padding: '14px 8px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '14px',
});

const successBoxStyle: React.CSSProperties = {
  background: '#E6F4EA',
  color: '#1B4332',
  padding: '12px 16px',
  borderRadius: '8px',
  border: '1px solid #A8D5B5',
  marginBottom: '16px',
  fontSize: '14px',
};

const errorBoxStyle: React.CSSProperties = {
  background: '#FCE8E6',
  color: '#A51D24',
  padding: '12px 16px',
  borderRadius: '8px',
  border: '1px solid #F5B7B1',
  marginBottom: '16px',
  fontSize: '14px',
};