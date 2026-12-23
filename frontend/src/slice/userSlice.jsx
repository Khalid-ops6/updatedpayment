import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Server address: online it comes from VITE_API_URL, on my computer it is localhost:5000
const serverURL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const loginThunk = createAsyncThunk("userSlice/loginThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/userLogin", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Invalid Credentials")
    }
})

export const registerThunk = createAsyncThunk("userSlice/registerThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/addUser", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Registeration Error")
    }
})

const initialState = {
    currentUser: {}, // email and userName of the logged in user
    message: null, // server response message
    isLoading: false,
    isError: false,
    isSuccess: false
}

const userSlice = createSlice(
    {
        name: "userSlice",
        initialState,
        reducers: {
            logout: (state) => {
                state.currentUser = {}
                state.message = null
                state.isLoading = false
                state.isError = false
                state.isSuccess = false
            },
            resetStatus: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                // for Login
                builder
                    .addCase(loginThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(loginThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.currentUser = action.payload.currentUser;
                        state.message = action.payload.message;
                    })
                    .addCase(loginThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // for Register
                    .addCase(registerThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(registerThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(registerThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { logout, resetStatus } = userSlice.actions
export default userSlice.reducer
