import React from 'react';
import type { QrOverrides, WeddingConfig } from '../../types/wedding';
import { MonogramEmblem } from '../MonogramEmblem';

interface QrPlaceholderCardProps {
  label: string;
  imageUrl?: string;
  href?: string;
  sizeClass?: string;
}

export const QrPlaceholderCard: React.FC<QrPlaceholderCardProps> = ({
  label,
  imageUrl,
  href,
  sizeClass = 'w-24 h-24',
}) => {
  const box = (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`${sizeClass} relative rounded-xl border-[1.5px] border-dashed border-[#D4AF37] bg-[#FDFBF7] flex items-center justify-center p-2 shadow-sm transition-transform hover:scale-[1.03]`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={label}
            className="w-full h-full object-contain rounded-md"
          />
        ) : (
          <svg
            viewBox="0 0 80 80"
            className="w-full h-full text-[#5C1622]/75"
            fill="none"
            aria-hidden="true"
          >
            {/* Three QR corner finder patterns */}
            <rect
              x="6"
              y="6"
              width="22"
              height="22"
              rx="3"
              stroke="currentColor"
              strokeWidth="2.4"
            />
            <rect x="12" y="12" width="10" height="10" rx="1.5" fill="#D4AF37" />

            <rect
              x="52"
              y="6"
              width="22"
              height="22"
              rx="3"
              stroke="currentColor"
              strokeWidth="2.4"
            />
            <rect x="58" y="12" width="10" height="10" rx="1.5" fill="#D4AF37" />

            <rect
              x="6"
              y="52"
              width="22"
              height="22"
              rx="3"
              stroke="currentColor"
              strokeWidth="2.4"
            />
            <rect x="12" y="58" width="10" height="10" rx="1.5" fill="#D4AF37" />

            {/* Subtle decorative QR modules */}
            <rect x="35" y="12" width="5" height="5" rx="1" fill="currentColor" opacity="0.45" />
            <rect x="36" y="24" width="6" height="6" rx="1" fill="#D4AF37" opacity="0.65" />
            <rect x="14" y="36" width="6" height="6" rx="1" fill="currentColor" opacity="0.45" />
            <rect x="34" y="36" width="12" height="12" rx="2" stroke="#D4AF37" strokeWidth="1.8" />
            <rect x="38" y="40" width="4" height="4" rx="0.8" fill="currentColor" />
            <rect x="54" y="36" width="6" height="6" rx="1" fill="currentColor" opacity="0.45" />
            <rect x="64" y="42" width="6" height="6" rx="1" fill="currentColor" opacity="0.45" />
            <rect x="36" y="56" width="6" height="6" rx="1" fill="currentColor" opacity="0.45" />
            <rect x="52" y="54" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2" opacity="0.65" />
            <rect x="65" y="65" width="7" height="7" rx="1.2" fill="#D4AF37" opacity="0.7" />
          </svg>
        )}
      </div>
      <span className="text-[11px] font-medium tracking-wide text-[#3B1E22]/90 text-center leading-tight max-w-[124px]">
        {label}
      </span>
    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto focus:outline-none"
      >
        {box}
      </a>
    );
  }
  return box;
};

interface SceneTypographyOverlayProps {
  config: WeddingConfig;
  qrOverrides?: QrOverrides;
  printScheduleMode?: boolean;
  overlayRef: React.RefObject<HTMLDivElement | null>;
}

export const SceneTypographyOverlay: React.FC<SceneTypographyOverlayProps> = ({
  config,
  qrOverrides,
  printScheduleMode = false,
  overlayRef,
}) => {
  const mapsQr = qrOverrides?.mapsUrl || config.assets.qrMapsUrl;
  const wazeQr = qrOverrides?.wazeUrl || config.assets.qrWazeUrl;

  const doaLines = [
    '“Ya Allah, satukanlah hati kedua mempelai ini',
    'sebagaimana Engkau menyatukan hati Adam dan Hawa,',
    'dan sebagaimana Engkau menyatukan hati',
    'Nabi Muhammad dan Khadijah.”',
  ];

  const mainDoa = config.blessings[2] || config.blessings[0];
  const secondaryDoa = config.blessings[0];

  return (
    <div
      ref={overlayRef}
      className="absolute inset-0 z-10 pointer-events-none select-none overflow-hidden"
    >
      {/* =================================================================== */}
      {/* SCENES 1-4 (kept mounted so GSAP refs stay valid across toggles)    */}
      {/* =================================================================== */}
      <div className={printScheduleMode ? 'hidden' : 'absolute inset-0'}>
        {/* SCENE 1: Dedicated container for Hero Stem & Monogram Splash (0s - 5.8s) */}
        <section
          aria-label="Babak 1"
          className="scene-1 absolute inset-0 pointer-events-none"
        />

        {/* SCENE 2: Main Cover Reveal (5.8s - 18.2s) */}
        <section
          aria-label="Babak 2"
          className="scene-2 absolute inset-0 flex flex-col items-center justify-center px-6 pt-8 pb-24 text-center"
        >
          <p
            data-anim="s2"
            className="font-serif-editorial text-[15px] sm:text-[16px] font-semibold uppercase tracking-[0.25em] text-[#5C1622] mb-2"
          >
            {config.event.title.toUpperCase()}
          </p>

          <div data-anim="s2" className="my-1">
            <MonogramEmblem
              className="w-24 h-24 sm:w-28 sm:h-28 mx-auto"
              customUrl={config.assets.monogramUrl}
            />
          </div>

          <h1
            data-anim="s2"
            className="font-script text-[56px] sm:text-[62px] leading-[1.08] text-[#5C1622] mt-1 mb-2.5 drop-shadow-[0_1px_1px_rgba(212,175,55,0.2)]"
          >
            {config.couple.bride.shortName} &amp; {config.couple.groom.shortName}
          </h1>

          <div
            data-anim="s2"
            className="flex flex-col items-center gap-1 border-y border-[#D4AF37]/45 py-2.5 px-6 my-1 bg-[#FDFBF7]/75 backdrop-blur-[1px] rounded-lg"
          >
            <span className="font-serif-editorial text-[15px] font-semibold tracking-[0.2em] uppercase text-[#5C1622]">
              SABTU | 20 MAC 2027
            </span>
            <span className="font-serif-editorial text-[14px] font-medium tracking-[0.18em] uppercase text-[#3B1E22]/90">
              {config.event.venueName.toUpperCase()}
            </span>
          </div>

          <div
            data-anim="s2"
            className="mt-4 max-w-[330px] space-y-2 rounded-2xl bg-[#FDFBF7]/78 backdrop-blur-[1px] px-4 py-3"
          >
            <p className="font-serif-editorial italic text-[15px] leading-[1.45] text-[#3B1E22]/95">
              {config.quote.translationMalay}
            </p>
            <p className="font-serif-editorial text-[13px] font-semibold tracking-[0.14em] uppercase text-[#5C1622]">
              {config.quote.source}
            </p>
          </div>
        </section>

        {/* SCENE 3: Formal Invitation, QR Placeholders & Contacts (18.2s - 29.7s) */}
        <section
          aria-label="Babak 3"
          className="scene-3 absolute inset-0 flex flex-col items-center justify-center px-5 pt-7 pb-24 text-center"
        >
          <div className="w-full max-w-[358px] flex flex-col items-center gap-1.5 rounded-2xl bg-[#FDFBF7]/84 backdrop-blur-[1.5px] px-4 py-3.5 shadow-[0_2px_22px_rgba(253,251,247,0.95)] border border-[#D4AF37]/20">
            <div data-anim="s3">
              <MonogramEmblem
                className="w-11 h-11 mx-auto"
                customUrl={config.assets.monogramUrl}
              />
            </div>

            <p
              data-anim="s3"
              className="font-serif-editorial italic font-semibold text-[15px] text-[#5C1622]"
            >
              {config.event.invitationGreeting}
            </p>

            <div
              data-anim="s3"
              className="space-y-0.5 text-[12px] font-semibold tracking-[0.07em] uppercase text-[#3B1E22]"
            >
              <p>
                {config.couple.groom.fatherName.toUpperCase()} &amp;{' '}
                {config.couple.groom.motherName.toUpperCase()}
              </p>
              <p className="text-[10.5px] tracking-[0.14em] text-[#D4AF37] font-bold">
                BERSAMA
              </p>
              <p>
                {config.couple.bride.fatherName.toUpperCase()} &amp;{' '}
                {config.couple.bride.motherName.toUpperCase()}
              </p>
            </div>

            <p
              data-anim="s3"
              className="text-[12px] leading-[1.4] text-[#3B1E22]/90 max-w-[325px]"
            >
              {config.event.invitationMessage}
            </p>

            <div data-anim="s3" className="my-0.5 leading-tight">
              <p className="font-script text-[31px] text-[#5C1622] leading-[1.06]">
                {config.couple.groom.fullName}
              </p>
              <span className="font-serif-editorial italic text-[13px] text-[#D4AF37]">
                &amp;
              </span>
              <p className="font-script text-[31px] text-[#5C1622] leading-[1.06]">
                {config.couple.bride.fullName}
              </p>
            </div>

            <div
              data-anim="s3"
              className="w-full rounded-xl border border-[#D4AF37]/40 bg-[#FDFBF7]/90 px-3 py-2 text-[11.5px] space-y-0.5 shadow-xs"
            >
              <p className="font-serif-editorial font-bold text-[13px] tracking-[0.07em] uppercase text-[#5C1622]">
                {config.event.dateDisplay} · {config.event.hijriDate}
              </p>
              <div className="text-[#3B1E22]/90 space-y-0.5 leading-snug">
                <p>
                  <span className="font-semibold text-[#5C1622]">Akad:</span>{' '}
                  {config.event.akad.time} · {config.event.akad.venue}
                </p>
                <p>
                  <span className="font-semibold text-[#5C1622]">Resepsi:</span>{' '}
                  {config.event.resepsi.time} · {config.event.resepsi.venue}
                </p>
              </div>
            </div>

            {/* Two Styled QR Placeholders side-by-side */}
            <div
              data-anim="s3"
              className="flex items-start justify-center gap-4 pt-1"
            >
              <QrPlaceholderCard
                label="QR Google Maps (Placeholder)"
                imageUrl={mapsQr}
                href={config.event.googleMapsUrl}
                sizeClass="w-24 h-24"
              />
              <QrPlaceholderCard
                label="QR Waze (Placeholder)"
                imageUrl={wazeQr}
                href={config.event.wazeUrl}
                sizeClass="w-24 h-24"
              />
            </div>

            {/* Key Contacts positioned safely inside central column above bottom florals */}
            <div
              data-anim="s3"
              className="w-full border-t border-[#D4AF37]/35 pt-2 mt-0.5 flex items-center justify-center flex-wrap gap-x-3 gap-y-0.5 text-[11.5px] text-[#3B1E22]"
            >
              {config.contacts.map((c) => {
                const shortLabel = c.name.split(' ')[0];
                return (
                  <a
                    key={c.phone}
                    href={`tel:${c.phone}`}
                    className="pointer-events-auto hover:text-[#5C1622] transition-colors font-medium"
                  >
                    <span className="font-semibold text-[#5C1622]">
                      {shortLabel}:
                    </span>{' '}
                    {c.phone}
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* SCENE 4: Closing Doa Walimatulurus (29.7s - 45.0s) */}
        <section
          aria-label="Babak 4"
          className="scene-4 absolute inset-0 flex flex-col items-center justify-center px-5 pt-8 pb-24 text-center"
        >
          <div className="w-full max-w-[348px] flex flex-col items-center rounded-2xl bg-[#FDFBF7]/84 backdrop-blur-[1.5px] px-5 py-6 shadow-[0_2px_22px_rgba(253,251,247,0.95)] border border-[#D4AF37]/20">
            <div data-anim="s4">
              <MonogramEmblem
                className="w-16 h-16 mx-auto mb-1.5"
                customUrl={config.assets.monogramUrl}
              />
            </div>

            <h2
              data-anim="s4"
              className="font-script text-[44px] text-[#5C1622] leading-none mb-3.5"
            >
              {config.couple.bride.shortName} &amp;{' '}
              {config.couple.groom.shortName}
            </h2>

            {mainDoa.arabic && (
              <p
                data-anim="s4"
                dir="rtl"
                className="font-arabic text-[21px] leading-[1.9] text-[#5C1622] max-w-[320px] mb-3"
              >
                {mainDoa.arabic}
              </p>
            )}

            <div className="space-y-1 max-w-[315px] font-serif-editorial italic text-[16.5px] leading-[1.48] text-[#3B1E22]">
              {doaLines.map((line) => (
                <p key={line} data-anim="s4">
                  {line}
                </p>
              ))}
            </div>

            {secondaryDoa && (
              <p
                data-anim="s4"
                className="font-serif-editorial text-[14px] leading-[1.48] text-[#3B1E22]/90 max-w-[310px] mt-3.5"
              >
                {secondaryDoa.translation}
              </p>
            )}

            <p
              data-anim="s4"
              className="font-serif-editorial font-semibold text-[18.5px] tracking-[0.06em] text-[#5C1622] mt-3.5"
            >
              Amin Ya Rabbal &apos;Alamin.
            </p>
          </div>
        </section>
      </div>

      {/* =================================================================== */}
      {/* PRINT CARD MODE (Schedule & Map page for /admin multi-page PDF)     */}
      {/* =================================================================== */}
      {printScheduleMode && (
        <section className="absolute inset-0 flex flex-col items-center justify-between px-6 pt-8 pb-24 text-center">
          <div className="w-full flex flex-col items-center">
            <MonogramEmblem
              className="w-12 h-12 mb-1"
              customUrl={config.assets.monogramUrl}
            />
            <p className="font-serif-editorial text-[13px] font-semibold uppercase tracking-[0.22em] text-[#5C1622]">
              ATUR CARA &amp; LOKASI
            </p>
            <h2 className="font-script text-[40px] text-[#5C1622] leading-tight">
              {config.couple.bride.shortName} &amp;{' '}
              {config.couple.groom.shortName}
            </h2>
          </div>

          <div className="w-full max-w-[335px] rounded-2xl border border-[#D4AF37]/45 bg-[#FDFBF7]/92 p-4 space-y-2.5 text-left shadow-sm">
            {config.event.schedule.map((item) => (
              <div
                key={item.time}
                className="flex items-start gap-2.5 border-b border-[#D4AF37]/20 last:border-b-0 pb-2 last:pb-0"
              >
                <span className="text-[12px] font-bold text-[#5C1622] min-w-[64px] pt-0.5">
                  {item.time}
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#3B1E22] leading-snug">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#3B1E22]/80 leading-snug">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="w-full max-w-[335px] rounded-2xl border border-[#D4AF37]/45 bg-[#FDFBF7]/92 p-3.5 text-center space-y-1.5">
            <p className="font-serif-editorial font-bold text-[14px] tracking-[0.12em] uppercase text-[#5C1622]">
              {config.event.venueName}
            </p>
            <p className="text-[11.5px] text-[#3B1E22]/90 leading-snug">
              {config.event.venueAddress}
            </p>
            <div className="flex items-center justify-center flex-wrap gap-2.5 pt-1">
              {config.event.dressCode.colorPalette.map((sw) => (
                <div key={sw.hex} className="flex items-center gap-1">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-[#3B1E22]/20 inline-block"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <span className="text-[10.5px] text-[#3B1E22]/85">
                    {sw.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
