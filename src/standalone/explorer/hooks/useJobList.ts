import {
    type ExplorerColumn,
    type ExplorerRow,
    type ExplorerSet,
    type ExplorerState,
    DEFAULT_STATE,
    getSearchSelectors,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import orderBy from "lodash/orderBy";
import { useMemo, useState } from "react";
import sift from "sift";

import { type ExplorerJob, JOB_COLUMNS } from "../../../components/explorer";

const COLUMNS = Object.values<ExplorerColumn<ExplorerJob>>(JOB_COLUMNS);
const PERMISSIONS = { open: true, expand: true, collapse: true };

/** What an app's server does for its explorer, here in memory: searches, sorts and cuts out a page. */
export function useJobList(jobs: ExplorerJob[]) {
    const [state, setState] = useState<ExplorerState>(DEFAULT_STATE);

    const found = useMemo(() => sortJobs(findJobs(jobs, state), state.sort), [jobs, state]);
    const rows = useMemo(
        () =>
            found.slice(state.page * state.pageSize, (state.page + 1) * state.pageSize).map(toRow),
        [found, state.page, state.pageSize],
    );

    return {
        rows,
        count: found.length,
        isLoading: false,
        onReload: () => setState((current) => ({ ...current })),
        state,
        onStateChange: (changes: Partial<ExplorerState>) =>
            setState((current) => ({ ...current, ...changes })),
    };
}

function findJobs(jobs: ExplorerJob[], state: ExplorerState) {
    const matchers = getSearchSelectors(state).map((selector) => sift(selector));
    const searchText = state.searchText.toLowerCase();

    return jobs.filter(
        (job) =>
            job.name.toLowerCase().includes(searchText) &&
            matchers.every((matches) => matches(job)),
    );
}

function sortJobs(jobs: ExplorerJob[], sort: ExplorerState["sort"]) {
    const [{ columnId, direction } = { columnId: "", direction: "asc" as const }] = sort;
    const sortBy = COLUMNS.find(({ id }) => id === columnId)?.sortBy;

    return sortBy ? orderBy(jobs, sortBy, direction) : jobs;
}

function toRow(job: ExplorerJob): ExplorerRow<ExplorerJob, ExplorerSet> {
    return { id: String(job._id), isSet: false, entity: job, permissions: PERMISSIONS };
}
