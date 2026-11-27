"use server";

import { auth } from "@/auth";
import { adminAuth, adminDb } from "@/config/firebaseAdmin"; // adjust import path

export async function deleteUserAccount(reason: string) {
  // 1. Get current session from NextAuth
  const session = await auth();

  if (!session?.user) {
    return { success: false, error: "Unauthorized access." };
  }

  // 2. Extract the user's UID (or email fallback)
  const uid = (session.user as any).id || (session.user as any).uid;
  const email = session.user.email;

  try {
    // A. If you have the UID, delete directly from Firebase Auth
    if (uid) {
      await adminAuth.deleteUser(uid);
      await adminDb.collection("users").doc(uid).delete();
    } 
    // B. Fallback: if session only has email, lookup Firebase Auth user by email
    else if (email) {
      const userRecord = await adminAuth.getUserByEmail(email);
      await adminAuth.deleteUser(userRecord.uid);
      await adminDb.collection("users").doc(userRecord.uid).delete();
    }

    // Optional: Save anonymous deletion feedback so you can analyze why users leave
    await adminDb.collection("account_deletions_feedback").add({
      reason,
      createdAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete account completely:", error);
    return { 
      success: false, 
      error: error.message || "Failed to delete account from Firebase." 
    };
  }
}