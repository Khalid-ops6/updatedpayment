import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ItemCard from "../comps/ItemCard";

const item = {
    _id: "abc123",
    name: "Aluminium Step Ladder",
    locationName: "Nizwa",
    pricePerDay: 2,
    isAvailable: false,
    imageUrl: "/images/ladder.jpg",
};

describe("ItemCard", () => {
    test("shows the item name, location, price and a link to the item page", () => {
        render(<MemoryRouter><ItemCard item={item} /></MemoryRouter>);

        expect(screen.getByText("Aluminium Step Ladder")).toBeInTheDocument();
        expect(screen.getByText("Nizwa")).toBeInTheDocument();
        expect(screen.getByText("2 OMR / day")).toBeInTheDocument();
        expect(screen.getByRole("link")).toHaveAttribute("href", "/items/abc123");
    });

    test("shows 'Not available' only when the item is not available", () => {
        const { rerender } = render(<MemoryRouter><ItemCard item={item} /></MemoryRouter>);
        expect(screen.getByText("Not available")).toBeInTheDocument();

        rerender(<MemoryRouter><ItemCard item={{ ...item, isAvailable: true }} /></MemoryRouter>);
        expect(screen.queryByText("Not available")).not.toBeInTheDocument();
    });
});
