import { mutation, query, MutationCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { assertMeetingMember } from "./meetingAuth";

export const getEditorState = query({
  args: { streamCallId: v.string() },
  handler: async (ctx, { streamCallId }) => {
    try {
      await assertMeetingMember(ctx, streamCallId);
    } catch {
      return null;
    }
    return await ctx.db
      .query("meetingEditorState")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", streamCallId))
      .first();
  },
});

async function claimCandidateIfNeeded(
  ctx: MutationCtx,
  interview: { _id: Id<"interviews">; candidateId?: string },
  identitySubject: string
) {
  if (interview.candidateId && interview.candidateId !== identitySubject) {
    throw new Error("Only the candidate can edit shared code");
  }
  if (!interview.candidateId) {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identitySubject))
      .first();
    if (user?.role !== "candidate") {
      throw new Error("Only the candidate can edit shared code");
    }
    await ctx.db.patch(interview._id, { candidateId: identitySubject });
  }
}

export const patchEditorState = mutation({
  args: {
    streamCallId: v.string(),
    code: v.string(),
    language: v.union(v.literal("javascript"), v.literal("python"), v.literal("java")),
    questionId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    const interview = await ctx.db
      .query("interviews")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", args.streamCallId))
      .first();
    if (!interview) throw new Error("Interview not found");

    await claimCandidateIfNeeded(ctx, interview, identity.subject);

    const now = Date.now();
    const existing = await ctx.db
      .query("meetingEditorState")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", args.streamCallId))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        code: args.code,
        language: args.language,
        questionId: args.questionId,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("meetingEditorState", {
        streamCallId: args.streamCallId,
        code: args.code,
        language: args.language,
        questionId: args.questionId,
        updatedAt: now,
      });
    }
  },
});

export const setLastExecution = mutation({
  args: {
    streamCallId: v.string(),
    lastExecutionJson: v.string(),
    code: v.string(),
    language: v.union(v.literal("javascript"), v.literal("python"), v.literal("java")),
    questionId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    const interview = await ctx.db
      .query("interviews")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", args.streamCallId))
      .first();
    if (!interview) throw new Error("Interview not found");

    await claimCandidateIfNeeded(ctx, interview, identity.subject);

    const now = Date.now();
    const existing = await ctx.db
      .query("meetingEditorState")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", args.streamCallId))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        lastExecutionJson: args.lastExecutionJson,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("meetingEditorState", {
        streamCallId: args.streamCallId,
        code: args.code,
        language: args.language,
        questionId: args.questionId,
        lastExecutionJson: args.lastExecutionJson,
        updatedAt: now,
      });
    }
  },
});
