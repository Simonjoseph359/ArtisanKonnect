"use client";

import React, { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { deleteUserAccount } from "@/app/actions/deleteAccount";
import { auth } from "@/config/firebase"; // Your client-side firebase config export
import { 
  updatePassword, 
  EmailAuthProvider, 
  reauthenticateWithCredential 
} from "firebase/auth";
import {
  FaUser,
  FaEnvelope,
  FaBriefcase,
  FaMoneyBillWave,
  FaLock,
  FaBell,
  FaShieldAlt,
  FaTrashAlt,
  FaSave,
  FaExclamationTriangle,
  FaTimes,
} from "react-icons/fa";

export default function ArtisanSettingsPage() {
  const { data: session } = useSession();

  // Profile state
  const [fullName, setFullName] = useState(session?.user?.name || "");
  const [email] = useState(session?.user?.email || "");
  const [specialty, setSpecialty] = useState("Electrician & Solar installation");
  const [hourlyRate, setHourlyRate] = useState("5000");
  const [isAvailable, setIsAvailable] = useState(true);

  // Security state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Notification state
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);

  // UI Feedback state
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteReasons = [
    "Not getting enough job requests",
    "Found another platform",
    "Technical issues / hard to use",
    "High service fees / pricing concerns",
    "Temporarily closing my business",
    "Other reason",
  ];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      await new Promise((res) => setTimeout(res, 800));
      setMessage({ type: "success", text: "Artisan profile updated successfully!" });
    } catch (err) {
      setMessage({ type: "error", text: "Failed to update profile settings." });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setMessage({ type: "error", text: "Please fill in both current and new passwords." });
      return;
    }

    setUpdatingPassword(true);
    setMessage({ type: "", text: "" });

    try {
      const user = auth.currentUser;
      if (!user || !user.email) {
        throw new Error("No authenticated user found. Please log in again.");
      }

      // 1. Re-authenticate the user for security before changing password
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // 2. Update to the new password
      await updatePassword(user, newPassword);

      setMessage({ type: "success", text: "Password changed successfully!" });
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      console.error("Password change error:", err);
      setMessage({ 
        type: "error", 
        text: err.code === "auth/wrong-password" 
          ? "Incorrect current password." 
          : err.message || "Password update failed." 
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handlePermanentDelete = async () => {
    if (!selectedReason) return;

    setIsDeleting(true);
    try {
      const result = await deleteUserAccount(selectedReason);

      if (!result.success) {
        alert(result.error || "Failed to delete account.");
        setIsDeleting(false);
        return;
      }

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
        <h1 className="text-2xl font-bold text-gray-900">Artisan Account Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your pro profile, rate details, security, and preferences.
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

      {/* SECTION 1: PUBLIC PRO PROFILE & AVAILABILITY */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FaBriefcase className="text-emerald-600" /> Professional Details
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

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Primary Specialty</label>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Base Rate / Hour (₦)</label>
              <div className="relative">
                <FaMoneyBillWave className="absolute left-3 top-3 text-gray-400 text-xs" />
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-gray-100">
            <div>
              <p className="text-sm font-semibold text-gray-800">Job Availability</p>
              <p className="text-xs text-gray-500">Toggle whether clients can request your services right now</p>
            </div>
            <button
              type="button"
              onClick={() => setIsAvailable(!isAvailable)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition duration-300 ${
                isAvailable ? "bg-emerald-600 justify-end" : "bg-gray-300 justify-start"
              }`}
            >
              <div className="bg-white w-4 h-4 rounded-full shadow-md" />
            </button>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-4 px-5 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition flex items-center gap-2"
          >
            <FaSave /> {saving ? "Saving Changes..." : "Save Profile"}
          </button>
        </form>
      </div>

      {/* SECTION 2: SECURITY & PASSWORD */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FaShieldAlt className="text-emerald-600" /> Security & Password
        </h2>

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Current Password</label>
            <div className="relative">
              <FaLock className="absolute left-3 top-3 text-gray-400 text-xs" />
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">New Password</label>
            <div className="relative">
              <FaLock className="absolute left-3 top-3 text-gray-400 text-xs" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-emerald-600 transition"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={updatingPassword}
            className="px-5 py-2 bg-gray-900 text-white text-xs font-semibold rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
          >
            {updatingPassword ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      </div>

      {/* SECTION 3: NOTIFICATIONS */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <FaBell className="text-emerald-600" /> Preferences
        </h2>

        <div className="flex items-center justify-between py-2 border-b border-gray-50">
          <div>
            <p className="text-sm font-semibold text-gray-800">New Job Alerts</p>
            <p className="text-xs text-gray-500">Get emailed when clients nearby submit a request</p>
          </div>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-semibold text-gray-800">SMS Notifications</p>
            <p className="text-xs text-gray-500">Receive urgent direct messages via SMS</p>
          </div>
          <input
            type="checkbox"
            checked={smsNotifications}
            onChange={(e) => setSmsNotifications(e.target.checked)}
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
          Deleting your artisan profile will remove your active listings, job history, and authentication status.
        </p>
        <button
          onClick={() => {
            setSelectedReason("");
            setShowDeleteModal(true);
          }}
          className="mt-4 px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition shadow-sm"
        >
          Delete Artisan Account
        </button>
      </div>

      {/* DELETE ACCOUNT MODAL POPUP */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 relative space-y-5">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
            >
              <FaTimes className="text-lg" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <FaExclamationTriangle className="text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Are you sure?</h3>
                <p className="text-xs text-gray-500">This action cannot be undone.</p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-gray-700">
                Why are you deleting your Artisan account? <span className="text-red-500">*</span>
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