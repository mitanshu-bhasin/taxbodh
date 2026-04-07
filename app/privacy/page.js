import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-xl">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 border-b pb-4">Privacy Policy</h1>
        <p className="mb-4 text-sm text-gray-500">Last updated: April 2026</p>
        
        <h2 className="text-2xl font-semibold mt-6 mb-3 text-gray-900">1. Information We Collect</h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          When you use TaxBodh, we collect minimal personal information to provide you with the best experience. If you sign in, we collect your basic profile information (like email, name, and profile picture provided by Google authentication). We also store your preferences and chat history if you opt-in.
        </p>

        <h2 className="text-2xl font-semibold mt-6 mb-3 text-gray-900">2. How We Use Your Data</h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          Your conversation history and settings are stored strictly to personalize your experience. Your data is not sold to third parties. Our AI models process your messages to generate responses but we do not use your private personal conversations to train public models.
        </p>

        <h2 className="text-2xl font-semibold mt-6 mb-3 text-gray-900">3. AI processing & Disclaimers</h2>
        <p className="mb-4 text-gray-700 leading-relaxed bg-blue-50 p-4 rounded-lg border border-blue-100">
          Messages sent to TaxBodh are processed by advanced language models. Do not share sensitive personal information (like passwords, actual PII, or financial account numbers) in the chat. The generated responses carry <strong>no legal standing or liability</strong>.
        </p>

        <h2 className="text-2xl font-semibold mt-6 mb-3 text-gray-900">4. Your Data Rights</h2>
        <p className="mb-4 text-gray-700 leading-relaxed">
          You have the right to request deletion of your account and associated data. Please contact support via our main page or use the tools provided in your settings menu to manage your data.
        </p>
        
        <div className="mt-8 pt-6 border-t flex justify-center">
          <Link href="/" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Return to Home</Link>
        </div>
      </div>
    </div>
  );
}
