import { completeVideoUpload } from "@/app/_domains/video/_services/complete-video-upload";
import { CompleteVideoUploadSchema } from "@/app/_domains/video/_services/complete-video-upload.schema";
import { deleteVideo } from "@/app/_domains/video/_services/delete-video";
import { DeleteVideoSchema } from "@/app/_domains/video/_services/delete-video.schema";
import { replaceVideoShareLink } from "@/app/_domains/video/_services/replace-video-share-link";
import { ReplaceVideoShareLinkSchema } from "@/app/_domains/video/_services/replace-video-share-link.schema";
import { updateVideoAnnotationsOpen } from "@/app/_domains/video/_services/update-video-annotations-open";
import { UpdateVideoAnnotationsOpenSchema } from "@/app/_domains/video/_services/update-video-annotations-open.schema";
import { updateVideoTitle } from "@/app/_domains/video/_services/update-video-title";
import { UpdateVideoTitleSchema } from "@/app/_domains/video/_services/update-video-title.schema";
import { protectedProcedure, router } from "@/server/trpc/trpc";
import { createReviewer } from "./reviewers/_services/create-reviewer";
import { CreateReviewerSchema } from "./reviewers/_services/create-reviewer.schema";
import { deleteReviewer } from "./reviewers/_services/delete-reviewer";
import { DeleteReviewerSchema } from "./reviewers/_services/delete-reviewer.schema";
import { listReviewers } from "./reviewers/_services/list-reviewers";
import { ListReviewersSchema } from "./reviewers/_services/list-reviewers.schema";
import { restoreReviewer } from "./reviewers/_services/restore-reviewer";
import { RestoreReviewerSchema } from "./reviewers/_services/restore-reviewer.schema";
import { revokeReviewer } from "./reviewers/_services/revoke-reviewer";
import { regenerateReviewerToken } from "./reviewers/_services/regenerate-reviewer-token";
import { RegenerateReviewerTokenSchema } from "./reviewers/_services/regenerate-reviewer-token.schema";
import { RevokeReviewerSchema } from "./reviewers/_services/revoke-reviewer.schema";
import { deleteProject } from "./settings/_services/delete-project";
import { DeleteProjectSchema } from "./settings/_services/delete-project.schema";
import { getProject } from "./settings/_services/get-project";
import { GetProjectSchema } from "./settings/_services/get-project.schema";
import { regenerateApiKey } from "./settings/_services/regenerate-api-key";
import { RegenerateApiKeySchema } from "./settings/_services/regenerate-api-key.schema";
import { updateProject } from "./settings/_services/update-project";
import { UpdateProjectSchema } from "./settings/_services/update-project.schema";
import { listProjects } from "./_services/list-projects";
import { ListProjectsSchema } from "./_services/list-projects.schema";
import { countNewFeedback } from "./inbox/_services/count-new-feedback";
import { CountNewFeedbackSchema } from "./inbox/_services/count-new-feedback.schema";
import { deleteFeedback } from "./inbox/_services/delete-feedback";
import { DeleteFeedbackSchema } from "./inbox/_services/delete-feedback.schema";
import { deleteFeedbackRecording } from "./inbox/_services/delete-feedback-recording";
import { requestFeedbackTranscript } from "./inbox/_services/request-feedback-transcript";
import { RequestFeedbackTranscriptSchema } from "./inbox/_services/request-feedback-transcript.schema";
import { DeleteFeedbackRecordingSchema } from "./inbox/_services/delete-feedback-recording.schema";
import { deleteFeedbacks } from "./inbox/_services/delete-feedbacks";
import { DeleteFeedbacksSchema } from "./inbox/_services/delete-feedbacks.schema";
import { countFeedbackDiagnostics } from "./inbox/_services/count-feedback-diagnostics";
import { CountFeedbackDiagnosticsSchema } from "./inbox/_services/count-feedback-diagnostics.schema";
import { getFeedbackDiagnostics } from "./inbox/_services/get-feedback-diagnostics";
import { GetFeedbackDiagnosticsSchema } from "./inbox/_services/get-feedback-diagnostics.schema";
import { getRecordingPlayback } from "./inbox/_services/get-recording-playback";
import { GetRecordingPlaybackSchema } from "./inbox/_services/get-recording-playback.schema";
import { getFeedbackMarkdown } from "./inbox/_services/get-feedback-markdown";
import { GetFeedbackMarkdownSchema } from "./inbox/_services/get-feedback-markdown.schema";
import { listArchivedFeedback } from "./inbox/_services/list-archived-feedback";
import { ListArchivedFeedbackSchema } from "./inbox/_services/list-archived-feedback.schema";
import { listSources } from "./inbox/_services/list-sources";
import { ListSourcesSchema } from "./inbox/_services/list-sources.schema";
import { listFeedback } from "./inbox/_services/list-feedback";
import { ListFeedbackSchema } from "./inbox/_services/list-feedback.schema";
import { moveFeedback } from "./inbox/_services/move-feedback";
import { MoveFeedbackSchema } from "./inbox/_services/move-feedback.schema";
import { restoreFeedbacks } from "./inbox/_services/restore-feedbacks";
import { RestoreFeedbacksSchema } from "./inbox/_services/restore-feedbacks.schema";
import { updateFeedbackAssignee } from "./inbox/_services/update-feedback-assignee";
import { UpdateFeedbackAssigneeSchema } from "./inbox/_services/update-feedback-assignee.schema";
import { updateFeedbackStatus } from "./inbox/_services/update-feedback-status";
import { UpdateFeedbackStatusSchema } from "./inbox/_services/update-feedback-status.schema";
import { updateFeedbacksStatus } from "./inbox/_services/update-feedbacks-status";
import { UpdateFeedbacksStatusSchema } from "./inbox/_services/update-feedbacks-status.schema";
import { getVideo } from "./videos/[videoId]/_services/get-video";
import { GetVideoSchema } from "./videos/[videoId]/_services/get-video.schema";
import { getVideoFeedbackExport } from "./videos/[videoId]/_services/get-video-feedback-export";
import { GetVideoFeedbackExportSchema } from "./videos/[videoId]/_services/get-video-feedback-export.schema";
import { getVideoUsage } from "./videos/_services/get-video-usage";
import { GetVideoUsageSchema } from "./videos/_services/get-video-usage.schema";
import { listVideos } from "./videos/_services/list-videos";
import { ListVideosSchema } from "./videos/_services/list-videos.schema";

// Every denial of the migrated operations reads a loaded row (the Project, or
// the Feedback and its Project), so all of them live in their service;
// `protectedProcedure` answers identity alone.
export const projectsRouter = router({
  list: protectedProcedure.input(ListProjectsSchema).query(({ input, ctx }) =>
    listProjects({
      organizationId: input.organizationId,
      userId: ctx.session.user.id,
    }),
  ),
  get: protectedProcedure.input(GetProjectSchema).query(({ input, ctx }) =>
    getProject({
      projectId: input.projectId,
      userId: ctx.session.user.id,
    }),
  ),
  update: protectedProcedure
    .input(UpdateProjectSchema)
    .mutation(({ input, ctx }) =>
      updateProject({
        projectId: input.projectId,
        name: input.name,
        domain: input.domain,
        widgetEnabled: input.widgetEnabled,
        userId: ctx.session.user.id,
      }),
    ),
  delete: protectedProcedure
    .input(DeleteProjectSchema)
    .mutation(({ input, ctx }) =>
      deleteProject({
        projectId: input.projectId,
        userId: ctx.session.user.id,
      }),
    ),
  // The key names the API key, not the Project the router already carries, so
  // it keeps the full service name.
  regenerateApiKey: protectedProcedure
    .input(RegenerateApiKeySchema)
    .mutation(({ input, ctx }) =>
      regenerateApiKey({
        projectId: input.projectId,
        userId: ctx.session.user.id,
      }),
    ),
  reviewer: router({
    list: protectedProcedure
      .input(ListReviewersSchema)
      .query(({ input, ctx }) =>
        listReviewers({
          projectId: input.projectId,
          userId: ctx.session.user.id,
        }),
      ),
    create: protectedProcedure
      .input(CreateReviewerSchema)
      .mutation(({ input, ctx }) =>
        createReviewer({
          projectId: input.projectId,
          name: input.name,
          userId: ctx.session.user.id,
        }),
      ),
    revoke: protectedProcedure
      .input(RevokeReviewerSchema)
      .mutation(({ input, ctx }) =>
        revokeReviewer({
          reviewerId: input.reviewerId,
          userId: ctx.session.user.id,
        }),
      ),
    regenerateToken: protectedProcedure
      .input(RegenerateReviewerTokenSchema)
      .mutation(({ input, ctx }) =>
        regenerateReviewerToken({
          reviewerId: input.reviewerId,
          userId: ctx.session.user.id,
        }),
      ),
    restore: protectedProcedure
      .input(RestoreReviewerSchema)
      .mutation(({ input, ctx }) =>
        restoreReviewer({
          reviewerId: input.reviewerId,
          userId: ctx.session.user.id,
        }),
      ),
    delete: protectedProcedure
      .input(DeleteReviewerSchema)
      .mutation(({ input, ctx }) =>
        deleteReviewer({
          reviewerId: input.reviewerId,
          userId: ctx.session.user.id,
        }),
      ),
  }),
  video: router({
    list: protectedProcedure.input(ListVideosSchema).query(({ input, ctx }) =>
      listVideos({
        projectId: input.projectId,
        userId: ctx.session.user.id,
      }),
    ),
    get: protectedProcedure
      .input(GetVideoSchema)
      .query(({ input, ctx }) =>
        getVideo({ videoId: input.videoId, userId: ctx.session.user.id }),
      ),
    getUsage: protectedProcedure
      .input(GetVideoUsageSchema)
      .query(({ input, ctx }) =>
        getVideoUsage({
          projectId: input.projectId,
          userId: ctx.session.user.id,
        }),
      ),
    completeUpload: protectedProcedure
      .input(CompleteVideoUploadSchema)
      .mutation(({ input, ctx }) =>
        completeVideoUpload({
          videoId: input.videoId,
          posterKey: input.posterKey,
          userId: ctx.session.user.id,
        }),
      ),
    rename: protectedProcedure
      .input(UpdateVideoTitleSchema)
      .mutation(({ input, ctx }) =>
        updateVideoTitle({
          videoId: input.videoId,
          title: input.title,
          userId: ctx.session.user.id,
        }),
      ),
    replaceShareLink: protectedProcedure
      .input(ReplaceVideoShareLinkSchema)
      .mutation(({ input, ctx }) =>
        replaceVideoShareLink({
          videoId: input.videoId,
          userId: ctx.session.user.id,
        }),
      ),
    setAnnotationsOpen: protectedProcedure
      .input(UpdateVideoAnnotationsOpenSchema)
      .mutation(({ input, ctx }) =>
        updateVideoAnnotationsOpen({
          videoId: input.videoId,
          open: input.open,
          userId: ctx.session.user.id,
        }),
      ),
    delete: protectedProcedure
      .input(DeleteVideoSchema)
      .mutation(({ input, ctx }) =>
        deleteVideo({ videoId: input.videoId, userId: ctx.session.user.id }),
      ),
    exportFeedback: protectedProcedure
      .input(GetVideoFeedbackExportSchema)
      .query(({ input, ctx }) =>
        getVideoFeedbackExport({
          videoId: input.videoId,
          userId: ctx.session.user.id,
        }),
      ),
  }),
  feedback: router({
    list: protectedProcedure.input(ListFeedbackSchema).query(({ input, ctx }) =>
      listFeedback({
        projectId: input.projectId,
        userId: ctx.session.user.id,
      }),
    ),
    countNew: protectedProcedure
      .input(CountNewFeedbackSchema)
      .query(({ input, ctx }) =>
        countNewFeedback({
          projectId: input.projectId,
          userId: ctx.session.user.id,
        }),
      ),
    listArchived: protectedProcedure
      .input(ListArchivedFeedbackSchema)
      .query(({ input, ctx }) =>
        listArchivedFeedback({
          projectId: input.projectId,
          page: input.page,
          pageSize: input.pageSize,
          search: input.search,
          sortBy: input.sortBy,
          sortOrder: input.sortOrder,
          userId: ctx.session.user.id,
        }),
      ),
    listSources: protectedProcedure
      .input(ListSourcesSchema)
      .query(({ input, ctx }) =>
        listSources({
          projectId: input.projectId,
          userId: ctx.session.user.id,
        }),
      ),
    getDiagnostics: protectedProcedure
      .input(GetFeedbackDiagnosticsSchema)
      .query(({ input, ctx }) =>
        getFeedbackDiagnostics({
          projectId: input.projectId,
          feedbackId: input.feedbackId,
          userId: ctx.session.user.id,
        }),
      ),
    countDiagnostics: protectedProcedure
      .input(CountFeedbackDiagnosticsSchema)
      .query(({ input, ctx }) =>
        countFeedbackDiagnostics({
          feedbackId: input.feedbackId,
          userId: ctx.session.user.id,
        }),
      ),
    getRecordingPlayback: protectedProcedure
      .input(GetRecordingPlaybackSchema)
      .query(({ input, ctx }) =>
        getRecordingPlayback({
          feedbackId: input.feedbackId,
          userId: ctx.session.user.id,
        }),
      ),
    getMarkdown: protectedProcedure
      .input(GetFeedbackMarkdownSchema)
      .query(({ input, ctx }) =>
        getFeedbackMarkdown({
          projectId: input.projectId,
          feedbackId: input.feedbackId,
          userId: ctx.session.user.id,
        }),
      ),
    updateStatus: protectedProcedure
      .input(UpdateFeedbackStatusSchema)
      .mutation(({ input, ctx }) =>
        updateFeedbackStatus({
          feedbackId: input.feedbackId,
          status: input.status,
          userId: ctx.session.user.id,
        }),
      ),
    updateAssignee: protectedProcedure
      .input(UpdateFeedbackAssigneeSchema)
      .mutation(({ input, ctx }) =>
        updateFeedbackAssignee({
          feedbackId: input.feedbackId,
          assigneeId: input.assigneeId,
          userId: ctx.session.user.id,
        }),
      ),
    move: protectedProcedure
      .input(MoveFeedbackSchema)
      .mutation(({ input, ctx }) =>
        moveFeedback({
          projectId: input.projectId,
          feedbackId: input.feedbackId,
          status: input.status,
          beforeId: input.beforeId,
          afterId: input.afterId,
          userId: ctx.session.user.id,
        }),
      ),
    // The plural services drop the entity the router already carries, so the
    // key keeps only the `Many` that tells the two apart.
    updateManyStatus: protectedProcedure
      .input(UpdateFeedbacksStatusSchema)
      .mutation(({ input, ctx }) =>
        updateFeedbacksStatus({
          projectId: input.projectId,
          feedbackIds: input.feedbackIds,
          status: input.status,
          userId: ctx.session.user.id,
        }),
      ),
    restoreMany: protectedProcedure
      .input(RestoreFeedbacksSchema)
      .mutation(({ input, ctx }) =>
        restoreFeedbacks({
          projectId: input.projectId,
          feedbackIds: input.feedbackIds,
          userId: ctx.session.user.id,
        }),
      ),
    delete: protectedProcedure
      .input(DeleteFeedbackSchema)
      .mutation(({ input, ctx }) =>
        deleteFeedback({
          feedbackId: input.feedbackId,
          userId: ctx.session.user.id,
        }),
      ),
    deleteRecording: protectedProcedure
      .input(DeleteFeedbackRecordingSchema)
      .mutation(({ input, ctx }) =>
        deleteFeedbackRecording({
          feedbackId: input.feedbackId,
          userId: ctx.session.user.id,
        }),
      ),
    requestTranscript: protectedProcedure
      .input(RequestFeedbackTranscriptSchema)
      .mutation(({ input, ctx }) =>
        requestFeedbackTranscript({
          feedbackId: input.feedbackId,
          userId: ctx.session.user.id,
        }),
      ),
    deleteMany: protectedProcedure
      .input(DeleteFeedbacksSchema)
      .mutation(({ input, ctx }) =>
        deleteFeedbacks({
          projectId: input.projectId,
          feedbackIds: input.feedbackIds,
          userId: ctx.session.user.id,
        }),
      ),
  }),
});
