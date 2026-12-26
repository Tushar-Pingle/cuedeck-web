import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Download, KeyRound } from 'lucide-react';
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
    <section id="pricing" className="scroll-mt-20 border-b border-slate-800/60 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-amber-deck">
            Founding 100 Launch Pricing
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Pay once. Train offline forever.
          </h2>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">
            No recurring subscriptions or surprise cloud credits. Secure global checkout with
            automatic tax receipts and instant license key delivery via Polar.sh.
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-5xl gap-8 lg:grid-cols-12">
          {/* Founding 100 Card */}
          <div className="studio-panel-elevated rounded-2xl p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-deck">
                  Founding 100 · Desktop v3.x
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-5xl font-bold tabular-nums text-slate-50">
                    $49
                  </span>
                  <span className="font-mono text-lg text-slate-400 line-through">$99</span>
                  <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    USD one-time
                  </span>
                </div>
              </div>
              <span className="rounded-lg border border-amber-deck/45 bg-amber-deck/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-deck">
                Save $50
              </span>
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-slate-800/80 pt-6">
              {PRICING_FEATURES.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {hasCheckoutUrl ? (
                <a
                  id="pricing-checkout-btn"
                  href={checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hardware-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base"
                >
                  Buy Founding License — $49
                  <ArrowRight className="h-4 w-4" />
                </a>
              ) : (
                <button
                  id="pricing-checkout-btn"
                  type="button"
                  onClick={() => setCheckoutNotice(true)}
                  className="hardware-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base"
                >
                  Buy Founding License — $49
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              <button
                id="pricing-download-btn"
                type="button"
                onClick={onOpenDownload}
                className="hardware-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-medium"
              >
                <Download className="h-4 w-4 text-cyan-deck" />
                Have a license? Download
              </button>
            </div>

            {checkoutNotice && (
              <div
                id="pricing-checkout-notice"
                className="mt-4 rounded-lg border border-amber-deck/40 bg-amber-deck/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100"
              >
                Founding 100 checkout is opening shortly. Try the 30-second live demo above or
                check back soon.
              </div>
            )}

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#080C12] p-3.5 text-xs text-slate-300">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-cyan-deck" />
              <p>
                <strong className="text-slate-100">Optional AI Coach — Zero Monthly Fees:</strong>{' '}
                Add your own Anthropic Claude API key anytime for live AI feedback on your
                transitions. Every deck, lesson, stem tool, and set builder works without a key.
              </p>
            </div>
          </div>

          {/* Comparison / Trust Column */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="studio-panel rounded-2xl p-6">
              <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Why One-Time Beats Subscriptions
              </div>
              <div className="mt-4 space-y-3.5 text-sm">
                <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">
                  <span className="text-slate-300">Recurring trainer apps</span>
                  <span className="font-mono text-slate-400">$120–$150+ / yr</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">
                  <span className="text-slate-300">Static DJ video courses</span>
                  <span className="font-mono text-slate-400">$150–$350+ (no MIDI)</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-semibold text-slate-50">CueDeck Founding 100</span>
                  <span className="font-mono font-bold text-cyan-deck">$49 once</span>
                </div>
              </div>
            </div>

            <div className="studio-panel rounded-2xl p-6">
              <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Instant Global Checkout
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Pay securely worldwide with major cards, Apple Pay, or Google Pay through Polar.sh.
                Your email receipt includes automatic tax invoices, your license key, and direct
                access to macOS, Windows, and Linux downloads.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="mx-auto mt-16 max-w-3xl">
          <h3 className="text-center font-display text-2xl font-bold text-slate-50">
            Frequently Asked Questions
          </h3>
          <div className="mt-6 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B0F15]"
                >
                  <button
                    id={`faq-toggle-${idx}`}
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-slate-100 transition hover:bg-slate-800/35 sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-cyan-deck' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/70 px-5 py-4 text-sm leading-relaxed text-slate-300">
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
