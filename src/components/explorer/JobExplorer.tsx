import {
    type EntityExplorerProps,
    type ExplorerColumn,
    type ExplorerSet,
    EntityExplorer,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import React from "react";

import { JOB_COLUMNS } from "./jobColumns";
import type { ExplorerJob } from "./jobTimes";

export interface JobExplorerProps<
    Entity extends ExplorerJob,
    EntitySet extends ExplorerSet,
> extends Omit<EntityExplorerProps<Entity, EntitySet>, "entityName" | "columns"> {
    /**
     * Default: `JOB_COLUMNS`. An app whose jobs have more fields passes a list made of these and its
     * own. Memoized, or a module-level constant.
     */
    columns?: ExplorerColumn<NoInfer<Entity>, NoInfer<EntitySet>>[];
}

/** cove's `EntityExplorer` of plain jobs. */
export function JobExplorer<Entity extends ExplorerJob, EntitySet extends ExplorerSet>({
    columns = JOB_COLUMNS,
    ...explorerProps
}: JobExplorerProps<Entity, EntitySet>) {
    return (
        <EntityExplorer<Entity, EntitySet> {...explorerProps} entityName="Job" columns={columns} />
    );
}
