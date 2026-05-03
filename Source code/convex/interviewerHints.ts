import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { assertMeetingMember } from "./meetingAuth";

export const storeHints = mutation({
  args: {
    streamCallId: v.string(),
    hints: v.array(v.string()),
    questionTitle: v.string(),
    isMock: v.boolean(),
  },
  handler: async (ctx, args) => {
    await assertMeetingMember(ctx, args.streamCallId);
    const now = Date.now();
    const existing = await ctx.db
      .query("meetingCodeHints")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", args.streamCallId))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        hints: args.hints,
        questionTitle: args.questionTitle,
        updatedAt: now,
        isMock: args.isMock,
      });
    } else {
      await ctx.db.insert("meetingCodeHints", {
        streamCallId: args.streamCallId,
        hints: args.hints,
        questionTitle: args.questionTitle,
        updatedAt: now,
        isMock: args.isMock,
      });
    }
  },
});

export const getHintsForInterviewer = query({
  args: { streamCallId: v.string() },
  handler: async (ctx, { streamCallId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!user || user.role !== "interviewer") return null;
    const doc = await ctx.db
      .query("meetingCodeHints")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", streamCallId))
      .first();
    if (!doc) return null;
    return {
      hints: doc.hints,
      questionTitle: doc.questionTitle,
      updatedAt: doc.updatedAt,
      isMock: doc.isMock ?? false,
    };
  },
});
