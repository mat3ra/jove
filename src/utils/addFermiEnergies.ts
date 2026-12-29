/**
 * Attach a Fermi energy to each result of a unit, computed for that result.
 *
 * A unit can return results of different kinds, e.g. `fermi_energy` and `band_structure`: the
 * calculator only knows a Fermi energy for some of them (band structures, densities of states), so
 * each result gets its own value rather than the value computed for the first result.
 */
export function addFermiEnergies<Result extends object>(
    results: Result[],
    calculateFermiEnergy?: (result: Result) => number | undefined,
): (Result & { fermiEnergy: number | undefined })[] {
    return results.map((result) => ({
        ...result,
        fermiEnergy: calculateFermiEnergy ? calculateFermiEnergy(result) : undefined,
    }));
}
