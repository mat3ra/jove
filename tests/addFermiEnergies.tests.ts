/* eslint-disable @typescript-eslint/no-floating-promises */
import assert from "node:assert";
import test from "node:test";

import { addFermiEnergies } from "../src/utils/addFermiEnergies";

const PROPERTIES_WITH_FERMI_ENERGY = ["band_structure", "density_of_states"];
const FERMI_ENERGY = 5.82;

/// Mimics the web application's calculator: a Fermi energy only for band structures and densities of states
function calculateFermiEnergy(result: { name: string }): number | undefined {
    return PROPERTIES_WITH_FERMI_ENERGY.includes(result.name) ? FERMI_ENERGY : undefined;
}

test("each result gets the Fermi energy computed for it, not for the first result", () => {
    // BerkeleyGW inteqp returns fermi_energy before band_structure
    const results = addFermiEnergies(
        [{ name: "fermi_energy" }, { name: "band_structure" }],
        calculateFermiEnergy,
    );
    assert.deepStrictEqual(results, [
        { name: "fermi_energy", fermiEnergy: undefined },
        { name: "band_structure", fermiEnergy: FERMI_ENERGY },
    ]);
});

test("results get no Fermi energy without a calculator", () => {
    assert.deepStrictEqual(addFermiEnergies([{ name: "band_structure" }]), [
        { name: "band_structure", fermiEnergy: undefined },
    ]);
});

test("no results give no results", () => {
    assert.deepStrictEqual(addFermiEnergies([], calculateFermiEnergy), []);
});
