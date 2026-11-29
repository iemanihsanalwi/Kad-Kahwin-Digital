import React, { useCallback, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  FileText,
  Image as ImageIcon,
  Lock,
  Pause,
  Play,
  QrCode,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { QrOverrides, StageController, WeddingConfig } from '../../types/wedding';
import { InvitationStage } from '../stage/InvitationStage';
import { KEYFRAME_PRESETS, TOTAL_DURATION } from '../../timeline/masterTimeline';
import {
  compositeSceneToCanvas,
  downloadCanvasImage,
  exportMultiPagePdf,
  type PdfPagePreset,
} from '../../lib/exportCompositor';

const SESSION_STORAGE_KEY = 'kadkahwin_admin_unlocked';

interface AdminExportStudioProps {
  config: WeddingConfig;
  onNavigateHome: () => void;
}

export const AdminExportStudio: React.FC<AdminExportStudioProps> = ({
  config,
  onNavigateHome,
}) => {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem(SESSION_STORAGE_KEY) === 'true';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const stageRef = useRef<StageController | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(15.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [stageReady, setStageReady] = useState(false);
  const [printScheduleMode, setPrintScheduleMode] = useState(false);

  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg'>('png');
  const [pdfPreset, setPdfPreset] = useState<PdfPagePreset>('9x16');
  const [busyStatus, setBusyStatus] = useState<string | null>(null);
  const [qrOverrides, setQrOverrides] = useState<QrOverrides>({});

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === config.admin.pin) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Kod PIN tidak sah. Sila cuba lagi.');
    }
  };

  const handleStageReady = useCallback(() => {
    setStageReady(true);
    setTimeout(() => {
      stageRef.current?.seekAndPause(15.0);
    }, 60);
  }, []);

  const handleTimeUpdate = useCallback((t: number, playing: boolean) => {
    setCurrentTime(t);
    setIsPlaying(playing);
  }, []);

  const jumpToKeyframe = (seconds: number, scheduleMode = false) => {
    setPrintScheduleMode(scheduleMode);
    stageRef.current?.setPrintScheduleMode(scheduleMode);
    stageRef.current?.seekAndPause(seconds);
    setCurrentTime(seconds);
    setIsPlaying(false);
  };

  const handleQrFileChange = (
    target: 'mapsUrl' | 'wazeUrl',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setQrOverrides((prev) => ({ ...prev, [target]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const captureSnapshotAt = async (
    seconds: number,
    scheduleMode = false
  ): Promise<HTMLCanvasElement> => {
    const ctrl = stageRef.current;
    if (!ctrl) throw new Error('Stage controller not ready');
    ctrl.setPrintScheduleMode(scheduleMode);
    ctrl.seekAndPause(seconds);
    const webglCanvas = ctrl.getWebGLCanvas();
    const overlayEl = ctrl.getOverlayElement();
    if (!webglCanvas || !overlayEl) {
      throw new Error('Canvas or overlay element unavailable');
    }
    return compositeSceneToCanvas(webglCanvas, overlayEl, 1080, 1920);
  };

  const handleExportCurrentScene = async () => {
    try {
      setBusyStatus('Merakam paparan 1080×1920...');
      const canvas = await captureSnapshotAt(currentTime, printScheduleMode);
      const stamp = Math.round(currentTime * 10);
      downloadCanvasImage(
        canvas,
        `alya-ieman-scene-${stamp}.${exportFormat}`,
        exportFormat
      );
    } catch (err) {
      console.error(err);
      alert('Gagal mengeksport imej. Sila cuba lagi.');
    } finally {
      setBusyStatus(null);
    }
  };

  const handleBatchExportAll = async () => {
    try {
      for (let i = 0; i < KEYFRAME_PRESETS.length; i++) {
        const kf = KEYFRAME_PRESETS[i];
        setBusyStatus(`Menjana imej ${i + 1}/4 (${kf.label})...`);
        const canvas = await captureSnapshotAt(kf.time, false);
        downloadCanvasImage(
          canvas,
          `alya-ieman-${kf.id}-1080x1920.${exportFormat}`,
          exportFormat
        );
      }
      // Restore Cover preview
      jumpToKeyframe(15.0, false);
    } catch (err) {
      console.error(err);
      alert('Gagal menjana kelompok imej.');
    } finally {
      setBusyStatus(null);
    }
  };

  const handleExportPdf = async () => {
    try {
      const pdfSequence = [
        { label: 'Muka Depan', time: 15.0, scheduleMode: false },
        { label: 'Jemputan & QR', time: 26.5, scheduleMode: false },
        { label: 'Atur Cara & Lokasi', time: 15.0, scheduleMode: true },
        { label: 'Doa Penutup', time: 42.0, scheduleMode: false },
      ];

      const renderedPages: HTMLCanvasElement[] = [];
      for (let i = 0; i < pdfSequence.length; i++) {
        const page = pdfSequence[i];
        setBusyStatus(`Menjana halaman PDF ${i + 1}/4 (${page.label})...`);
        const canvas = await captureSnapshotAt(page.time, page.scheduleMode);
        renderedPages.push(canvas);
      }

      setBusyStatus('Menyusun fail PDF...');
      exportMultiPagePdf(
        renderedPages,
        pdfPreset,
        `Kad-Kahwin-Alya-Ieman-${pdfPreset.toUpperCase()}.pdf`
      );
      jumpToKeyframe(15.0, false);
    } catch (err) {
      console.error(err);
      alert('Gagal menjana PDF.');
    } finally {
      setBusyStatus(null);
    }
  };

  if (!unlocked) {
    return (
      <div className="min-h-[100dvh] bg-[#EFECE4] flex items-center justify-center p-4">
        <form
          onSubmit={handlePinSubmit}
          className="w-full max-w-sm rounded-3xl border border-[#D4AF37]/55 bg-[#FDFBF7] p-6 shadow-xl space-y-4 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#F3E5AB]/30 text-[#5C1622]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif-editorial text-2xl font-bold text-[#5C1622]">
              Export Studio
            </h1>
            <p className="text-xs text-[#3B1E22]/75 mt-1">
              Masukkan PIN pentadbir untuk menjana kad imej &amp; PDF
            </p>
          </div>

          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••••"
            maxLength={12}
            className="w-full rounded-xl border border-[#D4AF37]/50 bg-white px-4 py-3 text-center font-mono text-lg tracking-[0.35em] text-[#5C1622] focus:border-[#5C1622] focus:outline-none"
          />

          {pinError && (
            <p className="text-xs font-medium text-red-700">{pinError}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#5C1622] py-3 text-xs font-semibold uppercase tracking-widest text-[#FDFBF7] shadow hover:bg-[#3B1E22] transition"
          >
            Buka Studio
          </button>

          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C1622]/80 hover:text-[#5C1622]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Kad Undangan</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#EFECE4] text-[#3B1E22] p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/45 bg-[#FDFBF7] px-4 py-3 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 px-3 py-1.5 text-xs font-semibold text-[#5C1622] hover:bg-[#F3E5AB]/30 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kad Utama</span>
            </button>
            <div>
              <h1 className="font-serif-editorial text-lg sm:text-xl font-bold text-[#5C1622]">
                Kad Kahwin Motion — Export Studio
              </h1>
              <p className="text-[11px] text-[#3B1E22]/70">
                Eksport imej 1080×1920 (9:16) &amp; e-kad PDF berbilang halaman tanpa pelayan
              </p>
            </div>
          </div>

          {busyStatus && (
            <span className="rounded-full bg-[#5C1622] px-3 py-1 text-[11px] font-semibold text-[#FDFBF7] animate-pulse">
              {busyStatus}
            </span>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Live 9:16 Stage Preview */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[360px] aspect-[9/16] rounded-2xl overflow-hidden border border-[#D4AF37]/55 shadow-2xl bg-[#FDFBF7]">
              <InvitationStage
                ref={stageRef}
                config={config}
                qrOverrides={qrOverrides}
                autoPlay={false}
                disableParallax={true}
                onReady={handleStageReady}
                onTimeUpdate={handleTimeUpdate}
              />
            </div>

            {/* Scrubber under preview */}
            <div className="w-full max-w-[360px] mt-3 rounded-2xl border border-[#D4AF37]/40 bg-[#FDFBF7] p-3 space-y-2 shadow-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!stageReady}
                  onClick={() =>
                    isPlaying
                      ? stageRef.current?.pause()
                      : stageRef.current?.play()
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#5C1622] text-[#FDFBF7] disabled:opacity-40"
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={TOTAL_DURATION}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setPrintScheduleMode(false);
                    stageRef.current?.setPrintScheduleMode(false);
                    stageRef.current?.seekAndPause(val);
                    setCurrentTime(val);
                  }}
                  className="flex-1 accent-[#5C1622]"
                />
                <span className="text-[11px] font-mono font-semibold text-[#5C1622] w-12 text-right">
                  {currentTime.toFixed(1)}s
                </span>
                <button
                  type="button"
                  onClick={() => jumpToKeyframe(0, false)}
                  title="Set semula"
                  className="p-1.5 rounded-lg border border-[#D4AF37]/40 text-[#5C1622] hover:bg-[#F3E5AB]/30"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Keyframe Selector */}
            <section className="rounded-2xl border border-[#D4AF37]/45 bg-[#FDFBF7] p-4 space-y-3 shadow-xs">
              <h2 className="font-serif-editorial text-base font-bold uppercase tracking-wider text-[#5C1622]">
                1. Lompat Ke Keyframe Babak
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {KEYFRAME_PRESETS.map((kf) => {
                  const active =
                    !printScheduleMode && Math.abs(currentTime - kf.time) < 0.2;
                  return (
                    <button
                      key={kf.id}
                      type="button"
                      disabled={!stageReady || !!busyStatus}
                      onClick={() => jumpToKeyframe(kf.time, false)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition ${
                        active
                          ? 'border-[#5C1622] bg-[#5C1622] text-[#FDFBF7]'
                          : 'border-[#D4AF37]/40 bg-white text-[#3B1E22] hover:border-[#5C1622]'
                      }`}
                    >
                      <p className="text-xs font-bold">{kf.label}</p>
                      <p
                        className={`text-[10px] font-mono ${
                          active ? 'text-[#F3E5AB]' : 'text-[#8A9A86]'
                        }`}
                      >
                        t = {kf.time.toFixed(1)}s
                      </p>
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={!stageReady || !!busyStatus}
                  onClick={() => jumpToKeyframe(15.0, true)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    printScheduleMode
                      ? 'border-[#5C1622] bg-[#5C1622] text-[#FDFBF7]'
                      : 'border-[#D4AF37]/40 bg-white text-[#3B1E22] hover:border-[#5C1622]'
                  }`}
                >
                  <p className="text-xs font-bold">Kad Atur Cara &amp; Peta</p>
                  <p
                    className={`text-[10px] font-mono ${
                      printScheduleMode ? 'text-[#F3E5AB]' : 'text-[#8A9A86]'
                    }`}
                  >
                    PDF Halaman 3
                  </p>
                </button>
              </div>
            </section>

            {/* QR Placeholder Preview Uploader */}
            <section className="rounded-2xl border border-[#D4AF37]/45 bg-[#FDFBF7] p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-[#5C1622]" />
                  <h2 className="font-serif-editorial text-base font-bold uppercase tracking-wider text-[#5C1622]">
                    2. Pratonton Imej QR (Memori Pelayar)
                  </h2>
                </div>
                {(qrOverrides.mapsUrl || qrOverrides.wazeUrl) && (
                  <button
                    type="button"
                    onClick={() => setQrOverrides({})}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C1622] hover:underline"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Set Semula QR</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#3B1E22]/75">
                Muat naik QR Google Maps &amp; Waze buat sementara sebelum menjana imej atau PDF.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 rounded-xl border border-dashed border-[#D4AF37]/60 bg-white p-3 cursor-pointer hover:bg-[#F3E5AB]/15">
                  <span className="text-xs font-semibold text-[#5C1622]">
                    QR Google Maps {qrOverrides.mapsUrl ? '(Dimuat)' : ''}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleQrFileChange('mapsUrl', e)}
                    className="text-[11px] text-[#3B1E22]/80"
                  />
                </label>

                <label className="flex flex-col gap-1.5 rounded-xl border border-dashed border-[#D4AF37]/60 bg-white p-3 cursor-pointer hover:bg-[#F3E5AB]/15">
                  <span className="text-xs font-semibold text-[#5C1622]">
                    QR Waze {qrOverrides.wazeUrl ? '(Dimuat)' : ''}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleQrFileChange('wazeUrl', e)}
                    className="text-[11px] text-[#3B1E22]/80"
                  />
                </label>
              </div>
            </section>

            {/* Export Images & Multi-page PDF */}
            <section className="rounded-2xl border border-[#D4AF37]/45 bg-[#FDFBF7] p-4 space-y-4 shadow-xs">
              <h2 className="font-serif-editorial text-base font-bold uppercase tracking-wider text-[#5C1622]">
                3. Eksport Imej 1080×1920 &amp; E-Kad PDF
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#D4AF37]/30 bg-white p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5C1622] flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
                      Format Imej
                    </span>
                    <div className="flex rounded-lg border border-[#D4AF37]/40 overflow-hidden text-[11px] font-semibold">
                      {(['png', 'jpeg'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setExportFormat(fmt)}
                          className={`px-2.5 py-1 uppercase ${
                            exportFormat === fmt
                              ? 'bg-[#5C1622] text-[#FDFBF7]'
                              : 'bg-white text-[#3B1E22]'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!stageReady || !!busyStatus}
                    onClick={handleExportCurrentScene}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#5C1622] py-2.5 text-xs font-semibold text-[#FDFBF7] hover:bg-[#3B1E22] disabled:opacity-45 transition"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Muat Turun Babak Semasa</span>
                  </button>

                  <button
                    type="button"
                    disabled={!stageReady || !!busyStatus}
                    onClick={handleBatchExportAll}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37] bg-[#FDFBF7] py-2.5 text-xs font-semibold text-[#5C1622] hover:bg-[#F3E5AB]/25 disabled:opacity-45 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Muat Turun Semua 4 Babak</span>
                  </button>
                </div>

                <div className="rounded-xl border border-[#D4AF37]/30 bg-white p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5C1622] flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#D4AF37]" />
                      Saiz PDF
                    </span>
                    <div className="flex rounded-lg border border-[#D4AF37]/40 overflow-hidden text-[11px] font-semibold">
                      {(['9x16', 'a5', 'a6'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setPdfPreset(sz)}
                          className={`px-2 py-1 uppercase ${
                            pdfPreset === sz
                              ? 'bg-[#5C1622] text-[#FDFBF7]'
                              : 'bg-white text-[#3B1E22]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="text-[11px] text-[#3B1E22]/75 leading-relaxed">
                    Menggabungkan Cover, Jemputan &amp; QR, Atur Cara &amp; Peta, dan Doa Penutup tanpa jidar cetak pelayar.
                  </p>

                  <button
                    type="button"
                    disabled={!stageReady || !!busyStatus}
                    onClick={handleExportPdf}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#3B1E22] py-2.5 text-xs font-semibold text-[#FDFBF7] hover:bg-[#5C1622] disabled:opacity-45 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Jana E-Kad PDF (4 Halaman)</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
