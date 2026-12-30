/** cove's explorer imports the stylesheets of its query builder, which Node cannot load. */
require.extensions[".css"] = () => {};
