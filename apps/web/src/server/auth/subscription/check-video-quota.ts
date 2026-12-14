import type { PrismaClient } from "@workspace/db/types";

export type VideoQuotaDenial =
  | { kind: "videoCount"; count: number; limit: number }
  | { kind: "videoFileSize"; size: number; cap: number }
  | { kind: "videoStorage"; used: number; budget: number };

export type VideoQuotaResult =
  { allowed: true } | { allowed: false; denial: VideoQuotaDenial };

// Fork: this instance stores on its own disk and has no Plans, so there is no
// video quota. The signature and the denial types stay upstream's so the video
// code that reads them merges unchanged.
export async function checkVideoQuota(
  _organizationId: string,
  _declaredSize: number,
  _prisma: PrismaClient,
  _options: { excludeVideoId?: string } = {},
): Promise<VideoQuotaResult> {
  return { allowed: true };
}
