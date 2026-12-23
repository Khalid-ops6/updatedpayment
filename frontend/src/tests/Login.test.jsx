import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { Route, Routes } from "react-router-dom";
import Login from "../comps/Login";
import { renderWithStore } from "./testUtils.jsx";

vi.mock("axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const loginPage = (
    <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<p>Home page</p>} />
    </Routes>
);

const fillAndSubmit = async (email, password) => {
    await userEvent.type(screen.getByLabelText("Email"), email);
    await userEvent.type(screen.getByLabelText("Password"), password);
    await userEvent.click(screen.getByRole("button", { name: "Login" }));
};

describe("Login", () => {
    test("shows the server message when the password is wrong", async () => {
        axios.post.mockRejectedValue({ response: { data: { message: "Wrong email or password." } } });
        renderWithStore(loginPage, { route: "/login" });

        await fillAndSubmit("yahya@gmail.com", "wrongpass");

        expect(await screen.findByText("Wrong email or password.")).toBeInTheDocument();
        expect(screen.queryByText("Home page")).not.toBeInTheDocument();
    });

    test("saves the user in Redux and goes to Home when login is correct", async () => {
        axios.post.mockResolvedValue({
            data: { currentUser: { email: "yahya@gmail.com", userName: "Yahya" }, message: "Login Success !" },
        });
        const store = renderWithStore(loginPage, { route: "/login" });

        await fillAndSubmit("yahya@gmail.com", "yahya954");

        expect(await screen.findByText("Home page")).toBeInTheDocument();
        expect(store.getState().user.currentUser.userName).toBe("Yahya");
        expect(axios.post).toHaveBeenCalledWith("http://localhost:5000/userLogin", {
            email: "yahya@gmail.com",
            password: "yahya954",
        });
    });
});
