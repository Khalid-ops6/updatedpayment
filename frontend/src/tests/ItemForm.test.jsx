import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import ItemForm from "../comps/ItemForm";
import { renderWithStore } from "./testUtils.jsx";

vi.mock("axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const emptyItem = {
    name: "",
    description: "",
    category: "",
    pricePerDay: "",
    condition: "Good",
    isAvailable: true,
    locationName: "",
    imageUrl: "",
    lat: null,
    lng: null,
};

describe("ItemForm", () => {
    beforeEach(() => {
        axios.get.mockResolvedValue({
            data: { allCategories: [{ _id: "1", name: "Tools" }, { _id: "2", name: "Cameras" }] },
        });
    });

    test("loads the categories from the server into the dropdown", async () => {
        renderWithStore(<ItemForm initialValues={emptyItem} buttonText="Publish Item" onSave={vi.fn()} />);

        expect(await screen.findByRole("option", { name: "Tools" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Cameras" })).toBeInTheDocument();
        expect(axios.get).toHaveBeenCalledWith("http://localhost:5000/allCategories");
    });

    test("does not save an empty form and shows the error messages", async () => {
        const onSave = vi.fn();
        renderWithStore(<ItemForm initialValues={emptyItem} buttonText="Publish Item" onSave={onSave} />);

        await userEvent.click(screen.getByRole("button", { name: "Publish Item" }));

        expect(await screen.findByText("Item name cannot be blank")).toBeInTheDocument();
        expect(screen.getByText("Please select a category!")).toBeInTheDocument();
        expect(screen.getByText("Price cannot be blank")).toBeInTheDocument();
        expect(onSave).not.toHaveBeenCalled();
    });

    test("sends the filled item with the radio and checkbox values", async () => {
        const onSave = vi.fn();
        renderWithStore(<ItemForm initialValues={emptyItem} buttonText="Publish Item" onSave={onSave} />);

        await userEvent.type(screen.getByLabelText("Item Name"), "Electric Drill");
        await userEvent.type(screen.getByLabelText("Description"), "Cordless drill");
        await userEvent.selectOptions(screen.getByLabelText("Category"), await screen.findByRole("option", { name: "Tools" }));
        await userEvent.type(screen.getByLabelText("Price per Day (OMR)"), "3");
        await userEvent.click(screen.getByLabelText("New"));
        await userEvent.click(screen.getByLabelText("Available for rent"));
        await userEvent.type(screen.getByLabelText("Location"), "Al Seeb, Muscat");
        await userEvent.click(screen.getByRole("button", { name: "Publish Item" }));

        await vi.waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
        expect(onSave.mock.calls[0][0]).toMatchObject({
            name: "Electric Drill",
            category: "Tools",
            pricePerDay: 3,
            condition: "New",
            isAvailable: false,
            locationName: "Al Seeb, Muscat",
        });
    });
});
