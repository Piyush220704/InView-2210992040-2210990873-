import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { MEETING_ENDED_ERROR_CODE } from "./meetingErrors";

export const getAllInterviews = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const interviews = await ctx.db.query("interviews").collect();

    return interviews;
  },
});

export const getMyInterviews = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    return await ctx.db
      .query("interviews")
      .withIndex("by_candidate_id", (q) => q.eq("candidateId", identity.subject))
      .collect();
  },
});

export const getInterviewByStreamCallId = query({
  args: { streamCallId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("interviews")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", args.streamCallId))
      .first();
  },
});

export const createInterview = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    status: v.string(),
    streamCallId: v.string(),
    candidateId: v.string(),
    interviewerIds: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    return await ctx.db.insert("interviews", {
      ...args,
    });
  },
});

export const updateInterviewStatus = mutation({
  args: {
    id: v.id("interviews"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.id, {
      status: args.status,
      ...(args.status === "completed" ? { endTime: Date.now() } : {}),
    });
  },
});

export const ensureMeetingInterview = mutation({
  args: { streamCallId: v.string() },
  handler: async (ctx, { streamCallId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    const clerkId = identity.subject;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .first();
    if (!user) throw new Error("User profile not found");

    const existing = await ctx.db
      .query("interviews")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", streamCallId))
      .first();

    const now = Date.now();

    if (existing?.status === "completed") {
      throw new Error(MEETING_ENDED_ERROR_CODE);
    }

    if (existing) {
      if (user.role === "interviewer" && !existing.interviewerIds.includes(clerkId)) {
        await ctx.db.patch(existing._id, {
          interviewerIds: [...existing.interviewerIds, clerkId],
        });
      }
      if (user.role === "candidate") {
        if (!existing.candidateId) {
          await ctx.db.patch(existing._id, { candidateId: clerkId });
        } else if (existing.candidateId !== clerkId) {
          throw new Error("Another candidate is already assigned to this meeting");
        }
      }
      return existing._id;
    }

    if (user.role === "interviewer") {
      return await ctx.db.insert("interviews", {
        title: "Meeting",
        startTime: now,
        status: "live",
        streamCallId,
        interviewerIds: [clerkId],
      });
    }

    return await ctx.db.insert("interviews", {
      title: "Meeting",
      startTime: now,
      status: "live",
      streamCallId,
      candidateId: clerkId,
      interviewerIds: [],
    });
  },
});

