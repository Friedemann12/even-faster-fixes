import { NARRATED_RECORDING_MAX_DURATION_SECONDS } from "@/app/_domains/feedback";

/**
 * Whether the Organization may receive one more narrated Recording, with the
 * counters the upload route answers with when it may not, and the Plan's
 * maximum duration the route holds the data part to once it is read. When it
 * may, `reachedByOne` says whether that one brings the count to its limit,
 * never off the cloud, where nothing is counted.
 */
export async function getNarratedRecordingCapacity(
  _organizationId: string,
): Promise<NarratedRecordingCapacity> {
  // Fork: no Plans, so nothing is counted and one more is always allowed.
  return {
    allowed: true,
    maxDurationSeconds: NARRATED_RECORDING_MAX_DURATION_SECONDS,
    reachedByOne: false,
  };
}

// The refused shape is upstream's: the upload route still answers it.
type NarratedRecordingCapacity =
  | { allowed: true; maxDurationSeconds: number; reachedByOne: boolean }
  | {
      allowed: false;
      maxDurationSeconds: number;
      current: number;
      limit: number;
    };

export type GetNarratedRecordingCapacityOutput = Awaited<
  ReturnType<typeof getNarratedRecordingCapacity>
>;
