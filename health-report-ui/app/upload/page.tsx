import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import UploadCard from "@/components/UploadCard";
import { ShieldCheck, Zap, Lock } from "lucide-react";

const points = [
  { icon: Zap, text: "Instant AI-powered analysis" },
  { icon: ShieldCheck, text: "Abnormal values automatically flagged" },
  { icon: Lock, text: "Your report is only used for this analysis" },
];

export default function UploadPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-14">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Upload Your Report
            </h1>
            <p className="mt-3 text-slate-600">
              We&apos;ll extract your results and build your health dashboard.
            </p>
          </div>

          <UploadCard />

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {points.map((point) => (
              <div
                key={point.text}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm"
              >
                <point.icon className="h-5 w-5 shrink-0 text-emerald-600" />
                <span>{point.text}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
