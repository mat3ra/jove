import type { JobSchema, WorkflowSchema } from "@mat3ra/esse/dist/js/types";

import type { ExplorerJob } from "../../components/explorer";

const MINUTE = 60 * 1000;

/** What a job has gone through by the time it has each status. */
const STATUS_TRACKS: Partial<Record<JobSchema["status"], string[]>> = {
    submitted: ["submitted"],
    active: ["submitted", "active"],
    finished: ["submitted", "active", "finished"],
    error: ["submitted", "active", "error"],
};

const STATUSES: JobSchema["status"][] = [
    "pre-submission",
    "submitted",
    "active",
    "finished",
    "error",
];

/** A job of each workflow, the statuses in turn. */
export function createDemoJobs(workflows: WorkflowSchema[]): ExplorerJob[] {
    return workflows.map((workflow, index) => {
        const status = STATUSES[index % STATUSES.length];
        const submittedAt = Date.now() - (index + 10) * MINUTE;

        return {
            _id: `job-${index}`,
            name: `Job ${index + 1}: ${workflow.name}`,
            status,
            startTime: "within 10 min",
            workflow,
            compute: {
                queue: "OR4",
                nodes: 1 + (index % 4),
                ppn: 4,
                timeLimit: "01:00:00",
                cluster: { fqdn: `master-production-cluster-00${1 + (index % 7)}.exabyte.io` },
            },
            _project: { _id: "project-1", slug: "demo-default" },
            statusTrack: STATUS_TRACKS[status]?.map((name, position) => ({
                status: name,
                trackedAt: submittedAt + position * 3 * MINUTE,
            })),
        };
    });
}
