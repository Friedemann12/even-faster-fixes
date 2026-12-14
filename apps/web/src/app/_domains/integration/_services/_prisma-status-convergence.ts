import { FeedbackStatusEnum } from "@/app/_domains/feedback";
import { prisma } from "@workspace/db";
import type { StatusConvergence, WrittenStatus } from "./update-status";

/**
 * The production dependencies of Status convergence. This fork has no Trackers
 * and no event bus: only the guarded Status write is real, the Issue link
 * methods answer "no link" and events go nowhere. The file keeps upstream's
 * name and shape so every Status writer merges unchanged.
 */
export function prismaStatusConvergence(
  db: typeof prisma = prisma,
): StatusConvergence {
  return {
    store: {
      writeStatuses({ feedbackIds, status, from }) {
        return db.$transaction(async (tx) => {
          const current = await tx.feedback.findMany({
            where: {
              id: { in: feedbackIds },
              ...(from && { status: { in: from } }),
            },
            select: { id: true, status: true },
          });

          // One write per Status read, each guarded on it: a Feedback whose
          // Status moved since the read is skipped, so the previous Status
          // reported for every Feedback written is the one it overwrote.
          const idsByStatus = new Map<string, string[]>();
          for (const row of current) {
            idsByStatus.set(row.status, [
              ...(idsByStatus.get(row.status) ?? []),
              row.id,
            ]);
          }

          const written: WrittenStatus[] = [];
          for (const [previous, previousIds] of idsByStatus) {
            const previousStatus = FeedbackStatusEnum.parse(previous);
            const ids = await tx.feedback.updateManyAndReturn({
              where: {
                id: { in: previousIds },
                status: { in: [previousStatus] },
              },
              data: { status },
              select: { id: true },
            });
            written.push(...ids.map(({ id }) => ({ id, previousStatus })));
          }

          return written;
        });
      },
      findIssueLink: async () => null,
      findFeedbackIssueLink: async () => null,
      recordConvergence: async () => {},
      refreshIssueState: async () => {},
      detachIssueLink: async () => {},
    },
    sendEvents: () => {},
  };
}
