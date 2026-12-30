/* eslint-disable @typescript-eslint/no-floating-promises */
import type { ExplorerColumn } from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import { type WorkflowSchema, QueueNameEnum } from "@mat3ra/esse/dist/js/types";
import { WorkflowStandata } from "@mat3ra/standata";
import assert from "node:assert";
import { mock, test } from "node:test";

import { type ExplorerJob, JOB_COLUMNS } from "../src/components/explorer";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

const standataWorkflows = new WorkflowStandata().getAll() as unknown as WorkflowSchema[];
const workflow = standataWorkflows.find(({ subworkflows }) => subworkflows.length > 1)!;

const finishedJob: ExplorerJob = {
    name: "Silicon bands",
    status: "finished",
    workflow,
    compute: {
        queue: QueueNameEnum.ordinaryRegular,
        nodes: 2,
        ppn: 16,
        timeLimit: "01:00:00",
        cluster: { fqdn: "master-production-20160630-cluster-001.exabyte.io" },
    },
    _project: { _id: "project-1", slug: "steve-default" },
    description: "A test job",
    startTime: "within 10 min",
    statusTrack: [
        { status: "submitted", trackedAt: 0 },
        { status: "active", trackedAt: 3 * SECOND },
        { status: "finished", trackedAt: HOUR + 2 * MINUTE + 6 * SECOND },
    ],
};

const columns = Object.values<ExplorerColumn<ExplorerJob>>(JOB_COLUMNS);

const getValues = (job: ExplorerJob) =>
    Object.fromEntries(columns.map(({ id, value }) => [id, value?.(job)]));

test("JOB_COLUMNS shows the fields of a plain job", () => {
    const [{ application }] = workflow.subworkflows;
    const values = getValues(finishedJob);

    assert.strictEqual(values.name, "Silicon bands");
    assert.strictEqual(values.workflowName, workflow.name);
    assert.ok(values.Applications?.split(", ").includes(application.name));
    assert.ok(values["applications-version"]?.split(", ").includes(application.version));
    assert.strictEqual(values.Cluster, "cluster-001");
    assert.strictEqual(values.queue, "OR");
    assert.strictEqual(values.nodes, "2");
    assert.strictEqual(values.cores, "16");
    assert.strictEqual(values.Status, "finished");
    assert.strictEqual(values.Project, "steve-default");
    assert.strictEqual(values.description, "A test job");
});

test("JOB_COLUMNS shows a job that is not on a cluster yet", () => {
    const values = getValues({
        ...finishedJob,
        name: "",
        status: "pre-submission",
        compute: { ...finishedJob.compute, cluster: { fqdn: "" } },
        statusTrack: undefined,
    });

    assert.strictEqual(values.name, "Untitled job");
    assert.strictEqual(values.Cluster, "");
    assert.strictEqual(values["Run Time"], undefined);
    assert.strictEqual(values["Wait Time"], undefined);
});

test("the run and wait times of a finished job are between its statuses", () => {
    const values = getValues(finishedJob);

    assert.strictEqual(values["Wait Time"], "3s");
    assert.strictEqual(values["Run Time"], "1h 2m 3s");
});

test("the run time of a job that failed ends with the failure", () => {
    const statusTrack = [
        { status: "submitted", trackedAt: 0 },
        { status: "active", trackedAt: MINUTE },
        { status: "error", trackedAt: 3 * MINUTE },
    ];

    const values = getValues({ ...finishedJob, status: "error", statusTrack });
    assert.strictEqual(values["Run Time"], "2m 0s");
});

test("a finished job has no run time when its end is not tracked", () => {
    const statusTrack = finishedJob.statusTrack?.slice(0, 2);
    assert.strictEqual(getValues({ ...finishedJob, statusTrack })["Run Time"], "-");
});

test("the wait time of a submitted job is the estimate of the scheduler", () => {
    const statusTrack = [{ status: "submitted", trackedAt: 0 }];
    const values = getValues({ ...finishedJob, status: "submitted", statusTrack });

    assert.strictEqual(values["Wait Time"], "within 10 min");
    assert.strictEqual(values["Run Time"], "-");
});

test("the run time of an active job counts to now", () => {
    mock.timers.enable({ apis: ["Date"], now: 5 * MINUTE + 3 * SECOND });
    const statusTrack = finishedJob.statusTrack?.slice(0, 2);
    const values = getValues({ ...finishedJob, status: "active", statusTrack });
    mock.timers.reset();

    assert.strictEqual(values["Wait Time"], "3s");
    assert.strictEqual(values["Run Time"], "5m 0s +");
});

test("JOB_COLUMNS keeps the ids the users' saved columns refer to", () => {
    assert.deepStrictEqual(
        columns.map(({ id }) => id),
        [
            "entityIcon",
            "name",
            "workflowName",
            "Applications",
            "applications-version",
            "Cluster",
            "queue",
            "nodes",
            "cores",
            "Run Time",
            "Wait Time",
            "Status",
            "Project",
            "description",
        ],
    );
});

test("an app picks a column by its name, and replaces one in its place", () => {
    const icon = { ...JOB_COLUMNS.icon, width: 50 };
    const [firstColumn, ...otherColumns] = Object.values({ ...JOB_COLUMNS, icon });

    assert.strictEqual(JOB_COLUMNS.status.id, "Status");
    assert.strictEqual(firstColumn, icon);
    assert.deepStrictEqual(otherColumns, columns.slice(1));
});

/** What MongoDB returns for a projection of these paths. */
function pickFields(document: unknown, paths: string[]): unknown {
    if (Array.isArray(document)) {
        return document.map((item) => pickFields(item, paths));
    }

    if (typeof document !== "object" || document === null) {
        return document;
    }

    const names = [...new Set(paths.map((path) => path.split(".")[0]))];

    return Object.fromEntries(
        Object.entries(document)
            .filter(([name]) => names.includes(name))
            .map(([name, value]) => {
                const nestedPaths = paths
                    .filter((path) => path.startsWith(`${name}.`))
                    .map((path) => path.slice(name.length + 1));
                const isWhole = paths.includes(name);

                return [name, isWhole ? value : pickFields(value, nestedPaths)];
            }),
    );
}

test("JOB_COLUMNS shows the same for a job with only the fields of the column", () => {
    const otherWorkflow = standataWorkflows.find(
        ({ subworkflows: [{ application }] }) =>
            application.name !== workflow.subworkflows[0].application.name,
    )!;
    const nestedWorkflow = { ...otherWorkflow, workflows: [{ ...otherWorkflow, workflows: [] }] };
    const job = { ...finishedJob, workflow: { ...workflow, workflows: [nestedWorkflow] } };

    columns.forEach(({ id, value, fields = [] }) => {
        assert.strictEqual(value?.(pickFields(job, fields) as ExplorerJob), value?.(job), id);
    });
    assert.ok(
        getValues(job).Applications?.includes(otherWorkflow.subworkflows[0].application.name),
    );
});
