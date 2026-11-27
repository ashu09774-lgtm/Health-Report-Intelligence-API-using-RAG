import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Button from "@/components/Button";
import {
  Upload,
  FileSearch,
  ShieldAlert,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: FileSearch,
    title: "Smart Extraction",
    description:
      "AI reads your PDF or text report and pulls out every lab parameter automatically.",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    icon: ShieldAlert,
    title: "Abnormal Detection",
    description:
      "Instantly highlights values that are high, low, or out of the normal range.",
    color: "text-red-600",
    bg: "bg-red-50",
  },
  {
    icon: Sparkles,
    title: "Clear Summaries",
    description:
      "Get a plain-language summary and practical recommendations you can understand.",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    icon: MessageSquareText,
    title: "Chat With Your Report",
    description:
      "Ask questions about your results and get instant, report-aware answers.",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-blue-50 via-emerald-50/40 to-transparent" />

          <div className="mx-auto max-w-6xl px-6 py-20 text-center sm:py-28">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-sm font-medium text-blue-700 shadow-sm">
              <Sparkles className="h-4 w-4" />
              AI-Powered Health Report Analysis
            </span>

            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
              Understand your medical reports in{" "}
              <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                seconds
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
              Upload your lab report and let AI extract your results, flag
              abnormal values, summarize the findings, and answer your questions
              — all in one clean dashboard.
            </p>

            <div className="mt-10 flex justify-center">
              <Button href="/upload" size="lg">
                <Upload className="h-5 w-5" />
                Upload Report
              </Button>
            </div>
          </div>
        </section>

        {/* Description */}
        <section className="mx-auto max-w-4xl px-6 pb-8 text-center">
          <p className="text-base leading-relaxed text-slate-600">
            Health Report Intelligence turns dense, hard-to-read lab reports into
            a clear, color-coded overview. No jargon, no guesswork — just a
            simple picture of your health, powered by AI.
          </p>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-slate-900">
              Everything you need to make sense of your results
            </h2>
            <p className="mt-3 text-slate-600">
              Four simple steps from raw report to real understanding.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-lg"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.bg} ${feature.color} transition-transform duration-300 ease-out group-hover:scale-110`}
                >
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-emerald-500 px-8 py-14 text-center shadow-lg">
            <h2 className="text-3xl font-bold text-white">
              Ready to decode your health report?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-blue-50">
              Upload your report now and get an instant, easy-to-read analysis.
            </p>
            <div className="mt-8 flex justify-center">
              <Button href="/upload" size="lg" variant="white">
                <Upload className="h-5 w-5" />
                Upload Your Report
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
