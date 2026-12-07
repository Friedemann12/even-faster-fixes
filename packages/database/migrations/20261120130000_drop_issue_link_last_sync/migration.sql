-- ADR-0025: the Mirrored Status replaced the time-window loop prevention, so
-- nothing reads these columns.
-- Fork: only the Trello link is altered. The GitHub, Jira and Linear link tables
-- were dropped by the fork's remove_* migrations.

-- AlterTable
ALTER TABLE "feedback_trello_issue_link" DROP COLUMN "lastSyncAt",
DROP COLUMN "lastSyncSource";
