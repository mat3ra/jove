import {
    type EntityExplorerProps,
    type ExplorerColumn,
    type ExplorerSet,
    EntityExplorer,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import React from "react";

import { JOB_COLUMNS } from "./config";
import type { ExplorerJob } from "./types";

const DEFAULT_COLUMNS: ExplorerColumn<ExplorerJob>[] = Object.values(JOB_COLUMNS);

export interface JobExplorerProps<
    Entity extends ExplorerJob,
    EntitySet extends ExplorerSet,
> extends Omit<EntityExplorerProps<Entity, EntitySet>, "entityName" | "columns"> {
    /**
     * Default: all of `JOB_COLUMNS`. An app whose jobs have more fields passes a list made of these
     * and its own. Memoized, or a module-level constant.
     */
    columns?: ExplorerColumn<NoInfer<Entity>, NoInfer<EntitySet>>[];
}

/** cove's `EntityExplorer` of plain jobs. */
export function JobExplorer<Entity extends ExplorerJob, EntitySet extends ExplorerSet>({
    columns = DEFAULT_COLUMNS,
    ...explorerProps
}: JobExplorerProps<Entity, EntitySet>) {
    return (
        <EntityExplorer<Entity, EntitySet> {...explorerProps} entityName="Job" columns={columns} />
    );
}
