
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../slice/userSlice.jsx";
import itemReducer from "../slice/itemSlice.jsx";
import requestReducer from "../slice/requestSlice.jsx";

const myStore = configureStore({
    reducer: {
        user: userReducer,
        myitem: itemReducer,
        request: requestReducer,
    },
});

export default myStore;
