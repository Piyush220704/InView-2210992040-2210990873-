import { MutationCtx, QueryCtx } from "./_generated/server";

export async function assertMeetingMember(ctx: QueryCtx | MutationCtx, streamCallId: string) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthorized");
  const interview = await ctx.db
    .query("interviews")
    .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", streamCallId))
    .first();
  if (!interview) throw new Error("Interview not found");

  const clerkId = identity.subject;
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
    .first();

  const isInterviewer = interview.interviewerIds.includes(clerkId);
  const isAssignedCandidate = interview.candidateId === clerkId;
  const canClaimCandidate =
    user?.role === "candidate" && !interview.candidateId;

  if (!isInterviewer && !isAssignedCandidate && !canClaimCandidate) {
    throw new Error("Forbidden");
  }
}
