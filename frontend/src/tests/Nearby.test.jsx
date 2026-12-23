import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Nearby from "../comps/Nearby";
import { renderWithStore } from "./testUtils.jsx";

vi.mock("axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const items = [
    { _id: "1", name: "Tent", locationName: "Nizwa", pricePerDay: 5, isAvailable: true, lat: 22.933, lng: 57.533 },
    { _id: "2", name: "Camera", locationName: "Al Khuwair", pricePerDay: 8, isAvailable: true, lat: 23.588, lng: 58.406 },
    { _id: "3", name: "Bike", locationName: "Qurum", pricePerDay: 4, isAvailable: true, lat: 23.614, lng: 58.495 },
    { _id: "4", name: "Old Chair", locationName: "No location", pricePerDay: 1, isAvailable: true },
];

describe("Nearby (Location-Based Service)", () => {
    beforeEach(() => {
        axios.get.mockResolvedValue({ data: { allItems: items } });
    });

    test("shows items nearest first and hides far items and items without a location", async () => {
        // pretend the user is in Al Khuwair, Muscat
        Object.defineProperty(navigator, "geolocation", {
            configurable: true,
            value: { getCurrentPosition: (ok) => ok({ coords: { latitude: 23.588, longitude: 58.39 } }) },
        });
        renderWithStore(<Nearby />);

        await userEvent.click(screen.getByRole("button", { name: "Find Items Near Me" }));

        const names = (await screen.findAllByRole("heading", { level: 5 })).map((h) => h.textContent);
        expect(names).toEqual(["Camera", "Bike"]); // Nizwa is more than 50 km away
        expect(screen.queryByText("Old Chair")).not.toBeInTheDocument();

        await userEvent.selectOptions(screen.getByLabelText("Show items within"), "all");
        const allNames = screen.getAllByRole("heading", { level: 5 }).map((h) => h.textContent);
        expect(allNames).toEqual(["Camera", "Bike", "Tent"]);
    });

    test("shows an error when the user blocks location access", async () => {
        Object.defineProperty(navigator, "geolocation", {
            configurable: true,
            value: { getCurrentPosition: (ok, fail) => fail({ message: "User denied Geolocation" }) },
        });
        vi.spyOn(console, "error").mockImplementation(() => {});
        renderWithStore(<Nearby />);

        await userEvent.click(screen.getByRole("button", { name: "Find Items Near Me" }));

        expect(await screen.findByText("Unable to retrieve your location. Please check location permissions.")).toBeInTheDocument();
    });
});
