import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { Route, Routes } from "react-router-dom";
import ItemDetails from "../comps/ItemDetails";
import { loginThunk } from "../slice/userSlice.jsx";
import { renderWithStore } from "./testUtils.jsx";

vi.mock("axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const item = {
    _id: "1", name: "Mountain Bike", description: "Bike", category: "Bicycles", condition: "Good",
    locationName: "Qurum", owner: "Yahya", pricePerDay: 4, isAvailable: true, imageUrl: "",
};

const openItem = async () => {
    const store = renderWithStore(
        <Routes><Route path="/items/:id" element={<ItemDetails />} /></Routes>,
        { route: "/items/1" }
    );
    store.dispatch({ type: loginThunk.fulfilled.type, payload: { currentUser: { userName: "Khalid" } } });
    await screen.findByLabelText("Start Date");
};

const chooseDates = (start, end) => {
    fireEvent.change(screen.getByLabelText("Start Date"), { target: { value: start } });
    fireEvent.change(screen.getByLabelText("End Date"), { target: { value: end } });
};

const fillCard = async (cardNumber, expiry) => {
    await userEvent.type(await screen.findByLabelText("Name on Card"), "Khalid");
    await userEvent.type(screen.getByLabelText("Card Number"), cardNumber);
    await userEvent.type(screen.getByLabelText("Expiry"), expiry);
    await userEvent.type(screen.getByLabelText("CVV"), "123");
    await userEvent.click(screen.getByRole("button", { name: "Pay 12 OMR" }));
};

describe("Payment", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        axios.get.mockResolvedValue({ data: { itemToEdit: item } });
        axios.post.mockResolvedValue({ data: { message: "Payment Accepted ! Request Sent ! Total price: 12 OMR" } });
    });

    test("does not open the payment when the dates are missing", async () => {
        await openItem();
        await userEvent.click(screen.getByRole("button", { name: "Send Request" }));

        expect(screen.getByText("Please choose a start date and an end date.")).toBeInTheDocument();
        expect(screen.queryByLabelText("Card Number")).not.toBeInTheDocument();
    });

    test("sends the request only after the payment, without the card details", async () => {
        await openItem();
        chooseDates("2090-01-01", "2090-01-04");
        await userEvent.click(screen.getByRole("button", { name: "Send Request" }));
        expect(await screen.findByLabelText("Card Number")).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();

        await fillCard("4242 4242 4242 4242", "12/89");

        expect(await screen.findByText(/Payment Accepted/)).toBeInTheDocument();
        expect(axios.post).toHaveBeenCalledTimes(1);
        expect(axios.post).toHaveBeenCalledWith("http://localhost:5000/addRequest", {
            itemId: "1", renter: "Khalid", startDate: "2090-01-01", endDate: "2090-01-04", isPaid: true,
        });
    });

    test("refuses a wrong card number and an expired card", async () => {
        await openItem();
        chooseDates("2090-01-01", "2090-01-04");
        await userEvent.click(screen.getByRole("button", { name: "Send Request" }));
        await fillCard("1234", "01/20");

        expect(await screen.findByText("Card number must be 16 digits")).toBeInTheDocument();
        expect(screen.getByText("This card is expired")).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
    });

    test("cancelling the payment sends nothing", async () => {
        await openItem();
        chooseDates("2090-01-01", "2090-01-04");
        await userEvent.click(screen.getByRole("button", { name: "Send Request" }));
        await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));

        expect(axios.post).not.toHaveBeenCalled();
    });
});