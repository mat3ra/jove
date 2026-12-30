import {
    type ExplorerColumn,
    type ExplorerSearch,
    EntityIcon,
    iconColumn,
    nameColumn,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import { getUsedApplications } from "@mat3ra/wode/dist/js/utils/workflow";
import PlaylistPlay from "@mui/icons-material/PlaylistPlay";
import React from "react";

import { JobStatusCell } from "./columns/JobStatusCell";
import { getRunTime, getWaitTime } from "./columns/jobTimes";
import type { ExplorerJob } from "./types";

/** What `getUsedApplications` reads: it also goes through the nested workflows, at every level. */
const APPLICATION_FIELDS = [
    "workflow.subworkflows.application.name",
    "workflow.subworkflows.application.version",
    "workflow.workflows.subworkflows.application",
    "workflow.workflows.workflows",
];

/**
 * The fields every job has, in the default order. An app picks columns by name, and replaces one with
 * `{ ...JOB_COLUMNS, icon }`. The ids are in the users' saved columns.
 */
export const JOB_COLUMNS = {
    icon: iconColumn(() => <EntityIcon icon={PlaylistPlay} />),
    name: {
        ...nameColumn,
        value: ({ name }) => name || "Untitled job",
    },
    workflowName: {
        id: "workflowName",
        title: "Workflow Name",
        sortBy: "workflow.name",
        fields: ["workflow.name"],
        value: ({ workflow }) => workflow.name,
    },
    applications: {
        id: "Applications",
        title: "Application",
        sortBy: "workflow.subworkflows.0.application.name",
        fields: APPLICATION_FIELDS,
        value: ({ workflow }) =>
            getUsedApplications(workflow)
                .map(({ name }) => name)
                .join(", "),
    },
    applicationVersions: {
        id: "applications-version",
        title: "Application Version",
        sortBy: "workflow.subworkflows.0.application.version",
        fields: APPLICATION_FIELDS,
        value: ({ workflow }) =>
            getUsedApplications(workflow)
                .map(({ version }) => version)
                .join(", "),
    },
    cluster: {
        id: "Cluster",
        title: "Cluster",
        sortBy: "compute.cluster.fqdn",
        fields: ["compute.cluster.fqdn"],
        value: ({ compute }) => compute.cluster?.fqdn?.match(/cluster-\d{3}/)?.[0] ?? "",
    },
    queue: {
        id: "queue",
        title: "Queue",
        sortBy: "compute.queue",
        fields: ["compute.queue"],
        value: ({ compute }) => compute.queue,
    },
    nodes: {
        id: "nodes",
        title: "Nodes",
        sortBy: "compute.nodes",
        fields: ["compute.nodes"],
        value: ({ compute }) => String(compute.nodes),
    },
    cores: {
        id: "cores",
        title: "Cores",
        sortBy: "compute.ppn",
        fields: ["compute.ppn"],
        value: ({ compute }) => String(compute.ppn),
    },
    runTime: {
        id: "Run Time",
        title: "Run Time",
        fields: ["status", "statusTrack"],
        value: getRunTime,
    },
    waitTime: {
        id: "Wait Time",
        title: "Wait Time",
        fields: ["status", "startTime", "statusTrack"],
        value: getWaitTime,
    },
    status: {
        id: "Status",
        title: "Status",
        pinned: "right",
        sortBy: "status",
        fields: ["status"],
        value: ({ status }) => status,
        render: ({ status }) => <JobStatusCell status={status} />,
    },
    project: {
        id: "Project",
        title: "Project Slug",
        isHidden: true,
        sortBy: "_project.slug",
        fields: ["_project.slug"],
        value: ({ _project }) => _project.slug,
    },
    description: {
        id: "description",
        title: "Description",
        isHidden: true,
        sortBy: "description",
        fields: ["description"],
        value: ({ description }) => description,
    },
} satisfies Record<string, ExplorerColumn<ExplorerJob>>;

/** The fields of the advanced search. The first one is the default. */
export const JOB_SEARCH_FIELDS: ExplorerSearch["fields"] = [
    { id: "name" },
    { id: "status" },
    { id: "workflow.name" },
    { id: "workflow.subworkflows.model.type" },
    { id: "workflow.subworkflows.model.subtype" },
    { id: "workflow.subworkflows.model.model.type" },
    { id: "workflow.subworkflows.model.model.subtype" },
    { id: "workflow.properties", type: "tags" },
    { id: "tags", type: "tags" },
];
