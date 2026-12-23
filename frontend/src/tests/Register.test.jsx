import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Register from "../comps/Register";
import { renderWithStore } from "./testUtils.jsx";

// a fake axios, so the test never uses the real server
vi.mock("axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const fillAndSubmit = async (password, confPassword) => {
    await userEvent.type(screen.getByLabelText("Name"), "Yahya");
    await userEvent.type(screen.getByLabelText("Email"), "yahya@gmail.com");
    await userEvent.type(screen.getByLabelText("Password"), password);
    await userEvent.type(screen.getByLabelText("Confirm Password"), confPassword);
    await userEvent.click(screen.getByRole("button", { name: "Register" }));
};

describe("Register", () => {
    beforeEach(() => {
        axios.post.mockReset();
    });

    test("does not register when the passwords are different", async () => {
        renderWithStore(<Register />);

        await fillAndSubmit("rent2026", "rent2027");

        expect(await screen.findByText("Passwords do not match")).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
    });

    test("does not register when the password is shorter than 6 characters", async () => {
        renderWithStore(<Register />);

        await fillAndSubmit("abc", "abc");

        expect(await screen.findByText("Password must be at least 6 characters")).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
    });
});
