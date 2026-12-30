import type { JobSchema } from "@mat3ra/esse/dist/js/types";
import { JOB_FINAL_STATUS_LIST, JobStatus } from "@mat3ra/jode/dist/js/enums";

/** A plain job, with the stored fields esse's schema does not have. */
export type ExplorerJob = JobSchema & {
    description?: string;
    /** When the job got each of its statuses, in milliseconds. */
    statusTrack?: { status: string; trackedAt: number }[];
};

const FINAL_STATUSES: string[] = JOB_FINAL_STATUS_LIST;

/** From submitted to active. */
export function getWaitTime(job: ExplorerJob): string | undefined {
    // While submitted, `startTime` is the scheduler's estimate (e.g. "within 10 min").
    if (job.status === "submitted") {
        return job.startTime;
    }

    const submittedAt = getTrackedAt(job, [JobStatus.submitted]);
    const activeAt = getTrackedAt(job, [JobStatus.active]);

    return submittedAt === undefined || activeAt === undefined
        ? undefined
        : formatDuration(activeAt - submittedAt);
}

/** From active to the end, or to now, with a "+" then. */
export function getRunTime(job: ExplorerJob): string | undefined {
    if (job.status === "submitted") {
        return "-";
    }

    const activeAt = getTrackedAt(job, [JobStatus.active]);

    if (activeAt === undefined) {
        return undefined;
    }

    if (!FINAL_STATUSES.includes(job.status)) {
        return `${formatDuration(Date.now() - activeAt)} +`;
    }

    const endedAt = getTrackedAt(job, FINAL_STATUSES);
    return endedAt === undefined ? "-" : formatDuration(endedAt - activeAt);
}

/** When the job got the first of these statuses that it has had. */
function getTrackedAt({ statusTrack = [] }: ExplorerJob, statuses: string[]) {
    return statuses
        .map((status) => statusTrack.find((item) => item.status === status))
        .find((item) => item !== undefined)?.trackedAt;
}

/** "1h 2m 3s", without the leading units that are zero: "5m 3s", "3s", "0s". */
function formatDuration(milliseconds: number) {
    const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds / 60) % 60;

    return [
        ...(hours ? [`${hours}h`] : []),
        ...(hours || minutes ? [`${minutes}m`] : []),
        `${totalSeconds % 60}s`,
    ].join(" ");
}
