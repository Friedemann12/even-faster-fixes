import { getStorageBucket, getStorageProvider } from "@/server/storage/config";
import {
  deleteStorageObjects,
  getStorageObject,
  putStorageObject,
} from "@/server/storage/objects";
import { getTranscriptionConfig } from "@/server/transcription/config";
import { createTranscriber } from "@/server/transcription/transcriber";
import { prisma } from "@workspace/db";
import { remuxAudioSegments } from "../_helpers/remux-audio-segments";
import { createJoinedAudio } from "./create-joined-audio";
import { TRANSCRIPTION_ATTEMPTS, updateTranscript } from "./update-transcript";
import { updateTranscriptAfterUnreadableAudio } from "./update-transcript-after-unreadable-audio";

/**
 * Prepares a narrated Recording's audio once it is stored: joins its segments
 * into one file, then transcribes it where the instance transcribes. Fork:
 * upstream runs this as a durable Inngest function with retries; here the
 * caller starts it in the web process and does not await it.
 */
// ponytail: one in-process attempt, no retries. A process restart mid-run
// leaves the transcript pending; move to a job queue if that ever bites.
export async function refreshNarratedRecording(feedbackId: string) {
  try {
    const joined = await createJoinedAudio(feedbackId, {
      db: prisma,
      storage: {
        bucket: getStorageBucket(),
        provider: getStorageProvider(),
        get: (key) => getStorageObject({ key }),
        put: putStorageObject,
        deleteMany: deleteStorageObjects,
      },
      remux: remuxAudioSegments,
    });

    const config = getTranscriptionConfig();
    if (joined.outcome === "unreadable") {
      await updateTranscriptAfterUnreadableAudio(feedbackId, {
        db: prisma,
        transcribes: config !== null,
      });
      return;
    }

    await updateTranscript(feedbackId, {
      db: prisma,
      getAudio: (key) => getStorageObject({ key }),
      transcriber: config ? createTranscriber(config) : null,
      // The last attempt: a retriable failure settles as unavailable, which a
      // Member can try again from the inbox, instead of staying pending.
      attempt: TRANSCRIPTION_ATTEMPTS,
    });
  } catch (error) {
    console.error(
      `Narrated Recording processing failed (feedbackId=${feedbackId}):`,
      error,
    );
  }
}
