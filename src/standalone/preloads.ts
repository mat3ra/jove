import JSONSchemasInterface from "@mat3ra/esse/dist/js/esse/JSONSchemasInterface";
import esseSchemas from "@mat3ra/esse/dist/js/schemas.json";
import { ApplicationRegistry } from "@mat3ra/standata";
import StandataDriver from "@mat3ra/standata/dist/js/StandataDriver";
import moment from "moment";

// Bootstrap — must run before any component renders.
JSONSchemasInterface.setSchemas(esseSchemas as any);
ApplicationRegistry.setDriver(new StandataDriver());

(window as any).moment = moment;
