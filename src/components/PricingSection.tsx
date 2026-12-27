import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Download, KeyRound, Laptop, ShieldCheck } from 'lucide-react';
import { FAQ_ITEMS, PRICING_FEATURES } from '../data/siteData';

interface PricingSectionProps {
  onOpenDownload: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenDownload }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  const checkoutUrl = (import.meta.env.VITE_POLAR_CHECKOUT_URL as string | undefined)?.trim() || '';
  const hasCheckoutUrl = Boolean(checkoutUrl && /^https:\/\//i.test(checkoutUrl));

  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-b border-white/[0.06] bg-[#0B0D10] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-tight text-amber-deck">
            Founding 100 Launch Pricing
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-[1.05] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl lg:text-[2.75rem]">
            Pay once. Train offline forever.
          </h2>
          <p className="mt-2.5 text-base text-[#98A4B3]">
            Zero recurring subscriptions or cloud stem credits. Instant global checkout with
            automatic tax invoices and license delivery via Polar.sh.
          </p>
        </div>

        <div className="mx-auto mt-9 grid max-w-6xl items-stretch gap-6 lg:grid-cols-12">
          {/* Primary Founding 100 Flagship Card */}
          <div className="studio-surface-elevated flex flex-col justify-between rounded-3xl p-6 sm:p-9 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-cyan-deck">
                    Founding 100 · Desktop v3.x
                  </div>
                  <div className="mt-3 flex items-baseline gap-3">
                    <span className="font-display text-5xl font-extrabold tabular-nums tracking-tight text-[#F5F7FA] sm:text-6xl">
                      $49
                    </span>
                    <span className="font-mono text-lg text-zinc-500 line-through">$99</span>
                    <span className="font-mono text-xs uppercase tracking-wider text-[#98A4B3]">
                      USD one-time
                    </span>
                  </div>
                </div>
                <span className="rounded-full border border-amber-deck/35 bg-amber-deck/10 px-3.5 py-1 font-mono text-xs font-semibold text-amber-deck">
                  Save $50
                </span>
              </div>

              <ul className="mt-7 space-y-3 border-t border-white/[0.08] pt-7">
                {PRICING_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-3 text-sm text-zinc-200 sm:text-[15px]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <div className="flex flex-col gap-3 sm:flex-row">
                {hasCheckoutUrl ? (
                  <a
                    id="pricing-checkout-btn"
                    href={checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-primary inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-sm sm:text-[15px]"
                  >
                    <span>Get Founding 100 · $49</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </a>
                ) : (
                  <button
                    id="pricing-checkout-btn"
                    type="button"
                    onClick={() => setCheckoutNotice(true)}
                    className="cta-primary inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-sm sm:text-[15px]"
                  >
                    <span>Get Founding 100 · $49</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                )}

                <button
                  id="pricing-download-btn"
                  type="button"
                  onClick={onOpenDownload}
                  className="cta-secondary inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3.5 text-sm"
                >
                  <Download className="h-4 w-4 shrink-0 text-cyan-deck" />
                  <span>Have a key? Download</span>
                </button>
              </div>

              {checkoutNotice && (
                <div
                  id="pricing-checkout-notice"
                  className="mt-4 rounded-2xl border border-amber-deck/35 bg-amber-deck/10 px-4 py-3 text-xs leading-relaxed text-amber-100"
                >
                  Founding 100 checkout is opening shortly. Check back soon for instant Polar.sh
                  license delivery.
                </div>
              )}

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-black/35 p-4 text-xs leading-relaxed text-zinc-400">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-cyan-deck" />
                <p>
                  <strong className="font-semibold text-zinc-100">
                    Optional AI Coach (Zero Monthly Fees):
                  </strong>{' '}
                  Paste your own Anthropic Claude API key anytime for live AI feedback on your
                  transitions. Every deck, lesson, 4-stem tool, and Camelot set builder runs without
                  an API key.
                </p>
              </div>
            </div>
          </div>

          {/* Right Balanced Trust & Platform Column */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="studio-surface rounded-3xl p-6">
              <div className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                Why One-Time Wins
              </div>
              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                  <span className="text-zinc-400">Recurring trainer apps</span>
                  <span className="font-mono text-zinc-400">$120-$150+ / yr</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                  <span className="text-zinc-400">Static DJ video courses</span>
                  <span className="font-mono text-zinc-400">$150-$350+ (no MIDI)</span>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="font-semibold text-[#F5F7FA]">CueDeck Founding 100</span>
                  <span className="font-mono text-base font-semibold text-cyan-deck">$49 once</span>
                </div>
              </div>
            </div>

            <div className="studio-surface rounded-3xl p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                <Laptop className="h-3.5 w-3.5 text-cyan-deck" />
                All Desktop Platforms Included
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                {[
                  { os: 'macOS', sub: 'M1-M4 & Intel' },
                  { os: 'Windows', sub: 'Setup & Portable' },
                  { os: 'Linux', sub: 'AppImage' },
                ].map((p) => (
                  <div
                    key={p.os}
                    className="rounded-xl border border-white/[0.07] bg-black/35 px-2.5 py-3"
                  >
                    <div className="font-display text-sm font-semibold text-zinc-100">{p.os}</div>
                    <div className="mt-0.5 text-[11px] text-zinc-500">{p.sub}</div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-zinc-400">
                Activate on 2 computers simultaneously and transfer licenses yourself in two clicks.
                Runs fully offline for up to 14 days between check-ins.
              </p>
            </div>

            <div className="studio-surface rounded-3xl p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Instant Global Checkout
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Pay securely worldwide with major cards, Apple Pay, or Google Pay through Polar.sh.
                Your email receipt delivers your tax invoice, license key, and immediate access to
                the Download Portal.
              </p>
            </div>
          </div>
        </div>

        {/* Clean Editorial FAQ */}
        <div className="mx-auto mt-20 max-w-3xl">
          <h3 className="text-center font-display text-2xl font-bold tracking-tight text-[#F5F7FA] sm:text-3xl">
            Frequently asked questions
          </h3>
          <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    id={`faq-toggle-${idx}`}
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-zinc-100 transition-colors hover:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
