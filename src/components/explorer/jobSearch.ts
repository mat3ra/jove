import type { ExplorerSearch } from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";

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
