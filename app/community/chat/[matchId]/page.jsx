// app/community/chat/[matchId]/page.jsx
// Dedicated conversation page for direct 1-to-1 chats with real-time polling, status ticks, and safety tools.

import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import BuddyMatch from "@/models/BuddyMatch";
import User from "@/models/User";
import { getMessagesForMatch } from "@/lib/messages";
import { getUserPresence } from "@/lib/presence";
import { getMyChats } from "@/lib/community";
import AppShell from "@/components/layout/AppShell";
import ChatWorkspace from "@/components/modules/community/chat/ChatWorkspace";

export const metadata = {
  title: "Chat – Campus Compass",
};

export default async function CommunityChatPage({ params }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/community");
  }

  const { matchId } = await params;
  if (!matchId || !mongoose.Types.ObjectId.isValid(matchId)) {
    notFound();
  }

  await connectDB();

  // Find the match using lean to preserve raw ObjectId values
  const rawMatch = await BuddyMatch.findById(matchId).lean();
  if (!rawMatch) {
    notFound();
  }

  const rawReqId = (rawMatch.requesterId || rawMatch.studentId)?.toString();
  const rawRecId = (rawMatch.recipientId || rawMatch.buddyId)?.toString();

  let userId = (user.id || user._id)?.toString();
  let isRequester = rawReqId === userId;
  let isRecipient = rawRecId === userId;

  // If session ID does not match directly, check if session user's email matches either participant
  if (!isRequester && !isRecipient && user.email) {
    const dbUser = await User.findOne({ email: user.email }).select("_id").lean();
    if (dbUser) {
      const currentDbId = dbUser._id.toString();
      if (rawReqId === currentDbId) {
        isRequester = true;
        userId = currentDbId;
      }
      if (rawRecId === currentDbId) {
        isRecipient = true;
        userId = currentDbId;
      }
    }
  }

  if (!isRequester && !isRecipient) {
    notFound();
  }

  if (rawMatch.status !== "active" && rawMatch.status !== "blocked") {
    redirect("/community?tab=chats");
  }

  const partnerId = isRequester ? rawRecId : rawReqId;
  const partnerDoc = await User.findById(partnerId)
    .select("name country regionGroup languages bio isSenior lastSeenAt isActive")
    .lean();

  const partnerPresence = partnerDoc?._id
    ? await getUserPresence(partnerDoc._id)
    : { online: false, lastSeenAt: null };

  // Concurrently fetch initial messages, partner presence, and all user active chats for desktop sidebar
  const [messagesResult, userChats] = await Promise.all([
    getMessagesForMatch({
      matchId,
      userId,
      limit: 50,
    }),
    getMyChats(user),
  ]);

  const activeChats = userChats.chats || [];

  const partnerName =
    partnerDoc?.name?.replace(/^\[SAMPLE\]\s*/i, "").replace(" (Sample)", "") || "Connection";
  const serializedPartner = {
    _id: partnerId,
    name: partnerName,
    country: partnerDoc?.country || "",
    regionGroup: partnerDoc?.regionGroup || "",
    languages: partnerDoc?.languages || [],
    bio: partnerDoc?.bio || "",
    isSenior: Boolean(partnerDoc?.isSenior),
    isActive: partnerDoc?.isActive !== false,
    lastSeenAt: partnerDoc?.lastSeenAt ? new Date(partnerDoc.lastSeenAt).toISOString() : null,
    online: partnerPresence.online,
  };

  return (
    <AppShell>
      <ChatWorkspace
        matchId={matchId}
        activeChats={activeChats}
        partner={serializedPartner}
        initialMessages={messagesResult.messages}
        initialPartnerPresence={partnerPresence}
        initialFirstUnreadId={messagesResult.firstUnreadId}
        currentUserId={userId}
        backHref="/community?tab=chats"
        matchStatus={rawMatch.status}
        blockedBy={rawMatch.blockedBy ? rawMatch.blockedBy.toString() : null}
      />
    </AppShell>
  );
}
