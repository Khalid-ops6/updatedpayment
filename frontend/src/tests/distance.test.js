import { getDistanceKm } from "../utils/distance.jsx";

describe("getDistanceKm (Location-Based Service)", () => {
    test("the distance from a place to itself is 0 km", () => {
        expect(getDistanceKm(23.588, 58.406, 23.588, 58.406)).toBe(0);
    });

    test("Muscat (Al Khuwair) to Nizwa is about 114 km", () => {
        const km = getDistanceKm(23.588, 58.406, 22.933, 57.533);
        expect(km).toBeGreaterThan(110);
        expect(km).toBeLessThan(120);
    });
});
