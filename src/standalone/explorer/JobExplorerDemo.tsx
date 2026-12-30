import {
    type ExplorerSearch,
    collapseAction,
    expandAction,
    openAction,
} from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import { LightMaterialUITheme } from "@mat3ra/cove/dist/theme";
import type { WorkflowSchema } from "@mat3ra/esse/dist/js/types";
import { Job } from "@mat3ra/jode";
import Box from "@mui/material/Box";
import { ThemeProvider } from "@mui/material/styles";
import React, { useMemo } from "react";

import { JOB_SEARCH_FIELDS, JobExplorer } from "../../components/explorer";
import { createDemoJobs } from "./demoJobs";
import { useJobList } from "./hooks/useJobList";

const ACTIONS = [openAction, expandAction, collapseAction];

/** What an app writes to have an explorer of jobs. */
export default function JobExplorerDemo({ workflows }: { workflows: WorkflowSchema[] }) {
    const jobs = useMemo(() => createDemoJobs(workflows), [workflows]);
    const list = useJobList(jobs);
    const search = useMemo<ExplorerSearch>(
        () => ({ fields: JOB_SEARCH_FIELDS, jsonSchema: Job.jsonSchema ?? {} }),
        [],
    );

    return (
        // The explorer needs the colors of cove's theme.
        <ThemeProvider theme={LightMaterialUITheme}>
            <Box
                sx={{
                    height: 700,
                    display: "flex",
                    color: "text.primary",
                    bgcolor: "background.default",
                }}
            >
                <JobExplorer {...list} actions={ACTIONS} search={search} />
            </Box>
        </ThemeProvider>
    );
}
