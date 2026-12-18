"use server";

import { requestLoginCode, verifyLoginCode } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";

export async function sendCode(email: string) {
  if (!dbConfigured) return { ok: false as const, error: "Accounts are being set up. Please order on WhatsApp for now." };
  return requestLoginCode(String(email));
}

export async function checkCode(email: string, code: string) {
  if (!dbConfigured) return { ok: false as const, error: "Accounts are being set up." };
  return verifyLoginCode(String(email), String(code));
}
