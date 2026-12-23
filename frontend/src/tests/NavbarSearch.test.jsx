import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { Route, Routes } from "react-router-dom";
import BrowseItems from "../comps/BrowseItems";
import SideMenu from "../comps/SideMenu";
import { renderWithStore } from "./testUtils.jsx";

vi.mock("axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const items = [
    { _id: "1", name: "Canon EOS 250D Camera", category: "Cameras", locationName: "Al Khuwair", pricePerDay: 8, isAvailable: true },
    { _id: "2", name: "Camera Tripod", category: "Cameras", locationName: "Bausher", pricePerDay: 1.5, isAvailable: true },
    { _id: "3", name: "Mountain Bike", category: "Bicycles", locationName: "Qurum", pricePerDay: 4, isAvailable: true },
];

describe("NavBar search", () => {
    test("searching from the menu opens Browse with only the matching items", async () => {
        axios.get.mockImplementation((url) =>
            Promise.resolve(url.endsWith("/allItems") ? { data: { allItems: items } } : { data: { allCategories: [] } })
        );
        renderWithStore(
            <div>
                <SideMenu />
                <Routes>
                    <Route path="/" element={<p>Home page</p>} />
                    <Route path="/browse" element={<BrowseItems />} />
                </Routes>
            </div>
        );

        await userEvent.type(screen.getByRole("searchbox", { name: "Search items" }), "camera");
        await userEvent.click(screen.getByRole("button", { name: "Go" }));

        expect(await screen.findByText("Canon EOS 250D Camera")).toBeInTheDocument();
        expect(screen.getByText("Camera Tripod")).toBeInTheDocument();
        expect(screen.queryByText("Mountain Bike")).not.toBeInTheDocument();
        expect(screen.getByPlaceholderText("Search by name")).toHaveValue("camera");
    });
});
