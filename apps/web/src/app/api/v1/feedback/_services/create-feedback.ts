import { getSignedAssetUrl } from "@/server/storage/get-signed-asset-url";
import { normalizeCustomMetadata } from "@fasterfixes/core";
import { prisma } from "@workspace/db";
import type { CreateFeedbackInput } from "./create-feedback.schema";

type CreateFeedbackServiceInput = {
  projectId: string;
  reviewerId: string;
  /** Set only when the widget sent a screenshot and its upload succeeded. */
  screenshotId?: string;
  data: CreateFeedbackInput;
};

/**
 * Records a Feedback a Reviewer submitted through the widget. The caller has already resolved the Project, matched the
 * origin, checked the Reviewer token and the Plan limit, so this write applies
 * no access rule of its own.
 */
export async function createFeedback({
  projectId,
  reviewerId,
  screenshotId,
  data,
}: CreateFeedbackServiceInput) {
  const customMetadata = data.customMetadata
    ? normalizeCustomMetadata(data.customMetadata).customMetadata
    : {};

  const feedback = await prisma.feedback.create({
    data: {
      projectId,
      reviewerId,
      comment: data.comment,
      pageUrl: data.pageUrl,
      clickX: data.clickX,
      clickY: data.clickY,
      selector: data.selector,
      browserName: data.browserName,
      browserVersion: data.browserVersion,
      os: data.os,
      viewportWidth: data.viewportWidth,
      viewportHeight: data.viewportHeight,
      metadata: data.metadata,
      diagnosticTrail: data.diagnosticTrail,
      // Left unset (stored as null) when no pair survives normalisation.
      customMetadata:
        Object.keys(customMetadata).length > 0 ? customMetadata : undefined,
      screenshotId,
    },
    include: {
      reviewer: { select: { id: true, name: true } },
      screenshot: { select: { key: true, provider: true, bucket: true } },
    },
  });

  const screenshotUrl = feedback.screenshot
    ? await getSignedAssetUrl(feedback.screenshot)
    : null;

  return {
    id: feedback.id,
    status: feedback.status,
    comment: feedback.comment,
    pageUrl: feedback.pageUrl,
    clickX: feedback.clickX,
    clickY: feedback.clickY,
    selector: feedback.selector,
    screenshotUrl,
    metadata: feedback.metadata,
    reviewer: feedback.reviewer,
    createdAt: feedback.createdAt,
  };
}

export type CreateFeedbackOutput = Awaited<ReturnType<typeof createFeedback>>;
