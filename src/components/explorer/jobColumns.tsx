import {
    type ExplorerColumn,
    EntityIcon,
    iconColumn,
    nameColumn,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import { getUsedApplications } from "@mat3ra/wode/dist/js/utils/workflow";
import PlaylistPlay from "@mui/icons-material/PlaylistPlay";
import React from "react";

import { JobStatusCell } from "./JobStatusCell";
import { type ExplorerJob, getRunTime, getWaitTime } from "./jobTimes";

/** What `getUsedApplications` reads: it also goes through the nested workflows, at every level. */
const APPLICATION_FIELDS = [
    "workflow.subworkflows.application.name",
    "workflow.subworkflows.application.version",
    "workflow.workflows.subworkflows.application",
    "workflow.workflows.workflows",
];

export const jobNameColumn: ExplorerColumn<ExplorerJob> = {
    ...nameColumn,
    value: ({ name }) => name || "Untitled job",
};

export const jobStatusColumn: ExplorerColumn<ExplorerJob> = {
    id: "Status",
    title: "Status",
    pinned: "right",
    sortBy: "status",
    fields: ["status"],
    value: ({ status }) => status,
    render: ({ status }) => <JobStatusCell status={status} />,
};

/** The fields every job has. The ids are in the users' saved columns. */
export const JOB_COLUMNS: ExplorerColumn<ExplorerJob>[] = [
    iconColumn(() => <EntityIcon icon={PlaylistPlay} />),
    jobNameColumn,
    {
        id: "workflowName",
        title: "Workflow Name",
        sortBy: "workflow.name",
        fields: ["workflow.name"],
        value: ({ workflow }) => workflow.name,
    },
    {
        id: "Applications",
        title: "Application",
        sortBy: "workflow.subworkflows.0.application.name",
        fields: APPLICATION_FIELDS,
        value: ({ workflow }) =>
            getUsedApplications(workflow)
                .map(({ name }) => name)
                .join(", "),
    },
    {
        id: "applications-version",
        title: "Application Version",
        sortBy: "workflow.subworkflows.0.application.version",
        fields: APPLICATION_FIELDS,
        value: ({ workflow }) =>
            getUsedApplications(workflow)
                .map(({ version }) => version)
                .join(", "),
    },
    {
        id: "Cluster",
        title: "Cluster",
        sortBy: "compute.cluster.fqdn",
        fields: ["compute.cluster.fqdn"],
        value: ({ compute }) => compute.cluster?.fqdn?.match(/cluster-\d{3}/)?.[0] ?? "",
    },
    {
        id: "queue",
        title: "Queue",
        sortBy: "compute.queue",
        fields: ["compute.queue"],
        value: ({ compute }) => compute.queue,
    },
    {
        id: "nodes",
        title: "Nodes",
        sortBy: "compute.nodes",
        fields: ["compute.nodes"],
        value: ({ compute }) => String(compute.nodes),
    },
    {
        id: "cores",
        title: "Cores",
        sortBy: "compute.ppn",
        fields: ["compute.ppn"],
        value: ({ compute }) => String(compute.ppn),
    },
    {
        id: "Run Time",
        title: "Run Time",
        fields: ["status", "statusTrack"],
        value: getRunTime,
    },
    {
        id: "Wait Time",
        title: "Wait Time",
        fields: ["status", "startTime", "statusTrack"],
        value: getWaitTime,
    },
    jobStatusColumn,
    {
        id: "Project",
        title: "Project Slug",
        isHidden: true,
        sortBy: "_project.slug",
        fields: ["_project.slug"],
        value: ({ _project }) => _project.slug,
    },
    {
        id: "description",
        title: "Description",
        isHidden: true,
        sortBy: "description",
        fields: ["description"],
        value: ({ description }) => description,
    },
];
