import type { JobSchema } from "@mat3ra/esse/dist/js/types";

/** A plain job, with the stored fields esse's schema does not have. */
export type ExplorerJob = JobSchema & {
    description?: string;
    /** When the job got each of its statuses, in milliseconds. */
    statusTrack?: { status: string; trackedAt: number }[];
};
