// app/api/currency/route.js
// Authenticated GET endpoint returning INR-anchored exchange rates with rate-limited manual refresh.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getExchangeRates } from "@/lib/currency/rates";

const refreshTimestamps = new Map();
const REFRESH_COOLDOWN_MS = 30 * 1000;

export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json(
      { error: "Please sign in to view exchange rates.", code: "unauthorized" },
      { status: 401 }
    );
  }

  const userId = String(session.user.id || session.user._id || session.user.email || "");
  const { searchParams } = new URL(request.url);
  const wantsRefresh = searchParams.get("refresh") === "1";

  let forceRefresh = false;
  if (wantsRefresh) {
    const now = Date.now();
    const lastRefresh = refreshTimestamps.get(userId) || 0;
    if (now - lastRefresh >= REFRESH_COOLDOWN_MS) {
      forceRefresh = true;
      refreshTimestamps.set(userId, now);
    }
  }

  const data = await getExchangeRates({ forceRefresh });
  return NextResponse.json(
    {
      ok: true,
      base: data.base,
      rates: data.rates,
      updatedAt: data.updatedAt,
      source: data.source,
      isLive: data.isLive,
    },
    { status: 200 }
  );
}
