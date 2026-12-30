[![npm version](https://badge.fury.io/js/%40mat3ra%2Fjove.svg)](https://badge.fury.io/js/%40mat3ra%2Fjove)
[![License: Apache](https://img.shields.io/badge/License-Apache-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)

# Jove

Job Viewer components.

## Installation

```bash
npm install @mat3ra/jove
```

## List jobs

`JobExplorer` is cove's `EntityExplorer` with the columns every job has. It shows the rows it is
given and reports what the user changes: loading and storing are up to the app.

```tsx
import { JOB_COLUMNS, JOB_SEARCH_FIELDS, JobExplorer } from "@mat3ra/jove/dist/components/explorer";

// Module-level constants: a new array on each render rebuilds the grid.
const COLUMNS = [
    ...Object.values({ ...JOB_COLUMNS, icon: ownIconColumn }),
    { id: "owner", title: "Owner", value: ({ owner }) => owner },
];
const SEARCH = { fields: JOB_SEARCH_FIELDS, jsonSchema };

<JobExplorer {...list} columns={COLUMNS} search={SEARCH} onOpen={openJob} />;
```

- Without `columns` it shows all of `JOB_COLUMNS`. For a short list, pick by name:
  `[JOB_COLUMNS.name, JOB_COLUMNS.status]`.
- It needs `@mui/x-data-grid-premium`, Material UI 9 and cove's theme. It is not in the main export, so
  who only shows a job does not load the grid.
- The ids of the columns are in the users' saved columns: do not rename them.
- `fields` of a column are the stored fields its cells read, for an app that loads only those.
- `src/standalone/explorer` is a complete example, with the rows in memory (`npm run dev`, the
  "Explorer" tab).
