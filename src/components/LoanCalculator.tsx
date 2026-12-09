"use client";

import { useState } from "react";
import { fmtRM } from "@/lib/constants";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./WhatsAppIcon";

export interface PriceOption {
  label: string;
  price: number;
}

interface Props {
  defaultPrice?: number;
  options?: PriceOption[]; // quick-pick buttons, e.g. unit types of a project
  contextName?: string; // shown in the WhatsApp message, e.g. "Trybe Residences @ SJ7"
}

const DEFAULTS = { downPct: "0", years: "35", rate: "3.8" };

const toNumber = (s: string) => {
  const n = parseFloat(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

export function LoanCalculator({ defaultPrice = 600000, options, contextName }: Props) {
  const [price, setPrice] = useState(String(defaultPrice));
  const [downPct, setDownPct] = useState(DEFAULTS.downPct);
  const [years, setYears] = useState(DEFAULTS.years);
  const [rate, setRate] = useState(DEFAULTS.rate);

  const p = Math.max(toNumber(price), 0);
  const dp = clamp(toNumber(downPct), 0, 100);
  const y = clamp(toNumber(years), 0, 40);
  const r = clamp(toNumber(rate), 0, 20);

  const downAmount = (p * dp) / 100;
  const loan = Math.max(p - downAmount, 0);
  const months = Math.round(y * 12);
  const monthlyRate = r / 1200;

  const valid = p > 0 && months > 0 && loan > 0;
  const monthly = !valid ? 0 : monthlyRate === 0 ? loan / months : (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
  const totalPaid = monthly * months;
  const totalInterest = Math.max(totalPaid - loan, 0);
  const principalShare = valid && totalPaid > 0 ? Math.round((loan / totalPaid) * 100) : 0;

  const message = `Hi, I used the loan calculator on your website${contextName ? ` for ${contextName}` : ""}. Price ${fmtRM(Math.round(p))}, loan ${fmtRM(Math.round(loan))} (${dp}% down payment), ${y} years at ${r}% a year, about ${fmtRM(Math.round(monthly))} a month. Could you help me check my options?`;

  const reset = () => {
    setPrice(String(defaultPrice));
    setDownPct(DEFAULTS.downPct);
    setYears(DEFAULTS.years);
    setRate(DEFAULTS.rate);
  };

  const field = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900";

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 p-6">
        {options?.length ? (
          <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Quick pick a price">
            {options.map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={p === o.price}
                onClick={() => setPrice(String(o.price))}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  p === o.price ? "bg-slate-900 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="space-y-4">
          <div>
            <label htmlFor="lc-price" className="text-sm font-semibold text-slate-900">
              Property price (RM)
            </label>
            <input id="lc-price" type="text" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={field} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="lc-down" className="text-sm font-semibold text-slate-900">
                Down payment (%)
              </label>
              <input id="lc-down" type="text" inputMode="decimal" value={downPct} onChange={(e) => setDownPct(e.target.value)} className={field} />
              <p className="mt-1 text-xs text-slate-500">{fmtRM(Math.round(downAmount))}</p>
            </div>
            <div>
              <label htmlFor="lc-years" className="text-sm font-semibold text-slate-900">
                Loan tenure (years)
              </label>
              <input id="lc-years" type="text" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} className={field} />
              <p className="mt-1 text-xs text-slate-500">Maximum depends on the bank and your age</p>
            </div>
          </div>

          <div>
            <label htmlFor="lc-rate" className="text-sm font-semibold text-slate-900">
              Interest rate (% a year)
            </label>
            <input id="lc-rate" type="text" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className={field} />
            <p className="mt-1 text-xs text-slate-500">Example rate only. Ask your bank for the current rate.</p>
          </div>
        </div>

        <button type="button" onClick={reset} className="mt-5 text-sm font-semibold text-slate-600 underline underline-offset-4 hover:text-slate-900">
          Reset
        </button>
      </div>

      <div className="rounded-2xl bg-slate-900 p-6 text-white">
        <p className="text-sm text-slate-300">Estimated monthly instalment</p>
        <p className="mt-1 font-display text-4xl font-semibold text-amber-300" aria-live="polite">
          {valid ? fmtRM(Math.round(monthly)) : "RM0"}
        </p>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-300">Loan amount</dt>
            <dd className="font-semibold">{fmtRM(Math.round(loan))}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-300">Total interest</dt>
            <dd className="font-semibold">{fmtRM(Math.round(totalInterest))}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-white/15 pt-3">
            <dt className="text-slate-300">Total payment</dt>
            <dd className="font-semibold">{fmtRM(Math.round(totalPaid))}</dd>
          </div>
        </dl>

        {valid && (
          <div className="mt-5">
            <div className="flex h-3 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
              <div className="bg-amber-400" style={{ width: `${principalShare}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-300">
              <span>Principal {principalShare}%</span>
              <span>Interest {100 - principalShare}%</span>
            </div>
          </div>
        )}

        <a
          href={waLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <WhatsAppIcon />
          Discuss this with us
        </a>

        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          For illustration only. Your actual instalment depends on bank approval, the interest rate, margin of finance
          and loan package. It does not include legal fees, stamp duty, insurance or other costs.
        </p>
      </div>
    </div>
  );
}
