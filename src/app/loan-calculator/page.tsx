import type { Metadata } from "next";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { LoanCalculator } from "@/components/LoanCalculator";
import { SITE_URL } from "@/lib/constants";
import { faqSchema } from "@/lib/seo";

const title = "House Loan Calculator Malaysia: Estimate Your Monthly Instalment";
const description =
  "Free house loan calculator. Enter the property price, down payment, tenure and interest rate to estimate your monthly home loan instalment.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/loan-calculator` },
  openGraph: { type: "website", url: `${SITE_URL}/loan-calculator`, title, description, locale: "en_MY" },
};

const faqs = [
  {
    question: "How is the monthly instalment calculated?",
    answer:
      "The calculator uses the standard instalment formula. It takes the loan amount (price minus down payment), the monthly interest rate (yearly rate divided by 12) and the number of months, and works out an equal monthly payment that repays the loan with interest by the end of the tenure.",
  },
  {
    question: "Is this the amount my bank will approve?",
    answer:
      "No. It is only an estimate. Your bank decides the approved loan amount, margin of finance, interest rate and package based on your income, commitments and credit record.",
  },
  {
    question: "Does the result include legal fees and stamp duty?",
    answer:
      "No. It covers the loan repayment only. Legal fees, stamp duty, insurance and other costs are extra and depend on the property and your loan.",
  },
  {
    question: "Will my instalment stay the same?",
    answer:
      "Not always. Many home loans have interest rates that can change over time, which would change your monthly instalment. Check the terms of your loan offer with your bank.",
  },
  {
    question: "What interest rate should I use?",
    answer:
      "Ask your bank for its current rate and use that. The default in the calculator is only an example. Try a few different rates to see how much your instalment can change.",
  },
];

export default function LoanCalculatorPage() {
  return (
    <main>
      <JsonLd data={faqSchema(faqs)} />

      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight md:text-5xl">House loan calculator</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-300">
            Estimate your monthly instalment in seconds. Change the price, down payment, tenure and interest rate to see how
            your repayment changes.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <LoanCalculator />
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-20">
        <h2 className="font-display text-2xl font-semibold text-slate-900 md:text-3xl">Frequently asked questions</h2>
        <div className="mt-6">
          <FaqAccordion faqs={faqs} />
        </div>
      </section>
    </main>
  );
}
