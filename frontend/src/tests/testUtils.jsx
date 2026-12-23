import { configureStore } from "@reduxjs/toolkit";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import userReducer from "../slice/userSlice.jsx";
import itemReducer from "../slice/itemSlice.jsx";
import requestReducer from "../slice/requestSlice.jsx";

// a new store for every test, so tests do not affect each other
export function makeStore() {
    return configureStore({
        reducer: {
            user: userReducer,
            myitem: itemReducer,
            request: requestReducer,
        },
    });
}

export function renderWithStore(component, { store = makeStore(), route = "/" } = {}) {
    render(
        <Provider store={store}>
            <MemoryRouter initialEntries={[route]}>
                {component}
            </MemoryRouter>
        </Provider>
    );
    return store;
}
