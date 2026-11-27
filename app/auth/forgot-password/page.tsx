"use client";

import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/config/firebase"; // Adjust path to match your client-side firebase config
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await sendPasswordResetEmail(auth, email);
      setMessage({
        type: "success",
        text: "Password reset link sent! Check your email inbox (and spam folder).",
      });
      setEmail("");
    } catch (error: any) {
      console.error("Password reset error:", error);
      setMessage({
        type: "error",
        text: error.message || "Failed to send reset email. Please verify the email address.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full p-8 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <Link
          href="/auth"
          className="inline-flex items-center text-xs font-semibold text-gray-500 hover:text-gray-800 mb-6 transition"
        >
          <FaArrowLeft className="mr-2" /> Back to Sign In
        </Link>

        <h1 className="text-xl font-bold text-gray-900 mb-2">Reset Password</h1>
        <p className="text-xs text-gray-500 mb-6">
          Enter your account email and we'll send you a secure link to reset your password.
        </p>

        {message.text && (
          <div
            className={`p-3 rounded-xl text-xs font-medium mb-4 ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handlePasswordReset} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition shadow-sm disabled:opacity-50"
          >
            {loading ? "Sending link..." : "Send Reset Link"}
          </button>
        </form>
      </div>
    </div>
  );
}