"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { deleteUserAccount } from "@/app/actions/deleteAccount";
import {
  FaUser,
  FaEnvelope,
  FaMapMarkerAlt,
  FaLock,
  FaBell,
  FaTrashAlt,
  FaSave,
  FaExclamationTriangle,
  FaTimes,
} from "react-icons/fa";

export default function ClientSettingsPage() {
  const { data: session } = useSession();

  // Profile State
  const [fullName, setFullName] = useState(session?.user?.name || "");
  const [email] = useState(session?.user?.email || "");
  const [location, setLocation] = useState("Enugu, Nigeria");

  // Passwords
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Notification & Feedback State
  const [bookingAlerts, setBookingAlerts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteReasons = [
    "No longer need local artisan services",
    "Found an artisan outside the platform",
    "Technical issues / hard to use",
    "Privacy or security concerns",
    "Creating a new account",
    "Other reason",
  ];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      await new Promise((res) => setTimeout(res, 800));
      setMessage({ type: "success", text: "Client profile updated successfully!" });
    } catch (err) {
      setMessage({ type: "error", text: "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  };

 const handlePermanentDelete = async () => {
  if (!selectedReason) return;

  setIsDeleting(true);
  try {
    // 1. Execute full deletion on the server (Firestore + Firebase Auth)
    const result = await deleteUserAccount(selectedReason);

    if (!result.success) {
      alert(result.error || "Failed to delete account.");
      setIsDeleting(false);
      return;
    }

    // 2. Clear local NextAuth session and send user home
    await signOut({ callbackUrl: "/auth" });
  } catch (err) {
    console.error(err);
    alert("An error occurred while deleting your account.");
    setIsDeleting(false);
  }
};

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 relative">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Client Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your personal info, saved location, and security settings.
        </p>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-xl text-sm font-medium ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* SECTION 1: PERSONAL INFORMATION */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FaUser className="text-emerald-600" /> Account Info
        </h2>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
              <div className="relative">
                <FaUser className="absolute left-3 top-3 text-gray-400 text-xs" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Email Address</label>
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-3 text-gray-400 text-xs" />
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-100 bg-gray-50 text-gray-500 rounded-lg outline-none cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Default Service Address</label>
            <div className="relative">
              <FaMapMarkerAlt className="absolute left-3 top-3 text-gray-400 text-xs" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-4 px-5 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition flex items-center gap-2"
          >
            <FaSave /> {saving ? "Saving..." : "Save Details"}
          </button>
        </form>
      </div>

      {/* SECTION 2: SECURITY */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FaLock className="text-emerald-600" /> Password & Security
        </h2>

        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
              placeholder="••••••••"
            />
          </div>

          <button
            type="button"
            className="px-5 py-2 bg-gray-900 text-white text-xs font-semibold rounded-lg hover:bg-gray-800 transition"
          >
            Update Password
          </button>
        </div>
      </div>

      {/* SECTION 3: PREFERENCES */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <FaBell className="text-emerald-600" /> Booking Notifications
        </h2>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-semibold text-gray-800">Job Status Updates</p>
            <p className="text-xs text-gray-500">Get notified when an artisan accepts or completes your booking</p>
          </div>
          <input
            type="checkbox"
            checked={bookingAlerts}
            onChange={(e) => setBookingAlerts(e.target.checked)}
            className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
          />
        </div>
      </div>

      {/* SECTION 4: DANGER ZONE */}
      <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
        <h2 className="text-base font-bold text-red-700 flex items-center gap-2">
          <FaTrashAlt /> Danger Zone
        </h2>
        <p className="text-xs text-red-600 mt-1">
          Deleting your account will erase your booking history and profile records permanently.
        </p>
        <button
          onClick={() => {
            setSelectedReason("");
            setShowDeleteModal(true);
          }}
          className="mt-4 px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition shadow-sm"
        >
          Delete Client Account
        </button>
      </div>

      {/* DELETE ACCOUNT MODAL POPUP */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 relative space-y-5">
            {/* Close Button */}
            <button
              onClick={() => setShowDeleteModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
            >
              <FaTimes className="text-lg" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <FaExclamationTriangle className="text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Are you sure?</h3>
                <p className="text-xs text-gray-500">This action cannot be undone.</p>
              </div>
            </div>

            {/* Question & Options */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-gray-700">
                Why are you deleting your Client account? <span className="text-red-500">*</span>
              </label>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {deleteReasons.map((reason, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-medium cursor-pointer transition ${
                      selectedReason === reason
                        ? "border-red-500 bg-red-50/50 text-red-900"
                        : "border-gray-200 hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deleteReason"
                      value={reason}
                      checked={selectedReason === reason}
                      onChange={(e) => setSelectedReason(e.target.value)}
                      className="accent-red-600"
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-2.5 text-xs font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              
              <button
                type="button"
                disabled={!selectedReason || isDeleting}
                onClick={handlePermanentDelete}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition shadow-sm ${
                  selectedReason && !isDeleting
                    ? "bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                    : "bg-red-200 text-white cursor-not-allowed opacity-60"
                }`}
              >
                {isDeleting ? "Deleting..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}