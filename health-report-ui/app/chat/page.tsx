import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatBox from "@/components/ChatBox";

export default function ChatPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-10">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Chat With Your Report
            </h1>
            <p className="mt-2 text-slate-600">
              Ask questions and get AI answers based on your uploaded report.
            </p>
          </div>

          <ChatBox />

          <p className="mt-4 text-center text-xs text-slate-400">
            AI-generated responses are informational only and not a medical
            diagnosis. Please consult a qualified healthcare professional.
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
