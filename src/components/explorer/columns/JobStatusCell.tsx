import { LabelCell } from "@mat3ra/cove/dist/mui-composed/components/entity-explorer";
import { JOB_STATUS_CLS, JobStatus } from "@mat3ra/jode/dist/js/enums";
import React from "react";

const CHIP_COLORS = ["default", "primary", "info", "success", "warning", "error"] as const;

/** jode gives the color of its enum as any string. */
function getStatusColor(status: string) {
    const jobStatus = Object.values(JobStatus).find((value) => String(value) === status);
    return CHIP_COLORS.find((color) => color === JOB_STATUS_CLS(jobStatus));
}

/** The first letter of the status in its color, the whole word in the tooltip. */
export function JobStatusCell({ status }: { status: string }) {
    return (
        <LabelCell
            text={status.charAt(0).toUpperCase()}
            color={getStatusColor(status)}
            description={status}
        />
    );
}
