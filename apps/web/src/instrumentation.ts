export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // An incomplete transcription configuration stops the server here, so the
  // owner never discovers it through unavailable transcripts.
  const { getTranscriptionConfig } =
    await import("@/server/transcription/config");
  getTranscriptionConfig();

  // Fork: upstream runs this from an Inngest cron. One web container is the
  // whole deployment here, so the server's own timer is enough.
  // ponytail: in-process timer, move to a real scheduler if the app ever runs
  // as several instances (the service is idempotent, so doubles only cost IO).
  const { deleteAbandonedVideoUploads } =
    await import("@/app/_domains/video/_services/delete-abandoned-video-uploads");
  const reap = () =>
    deleteAbandonedVideoUploads(new Date()).catch((error: unknown) => {
      console.error("Failed to delete abandoned Video uploads:", error);
    });
  void reap();
  setInterval(() => void reap(), 60 * 60 * 1000).unref();
}
