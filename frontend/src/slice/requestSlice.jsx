import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Server address: online it comes from VITE_API_URL, on my computer it is localhost:5000
const serverURL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const addRequestThunk = createAsyncThunk("requestSlice/addRequestThunk", async (requestData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/addRequest", requestData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const sentRequestsThunk = createAsyncThunk("requestSlice/sentRequestsThunk", async (renter, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/sentRequests/" + renter)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const receivedRequestsThunk = createAsyncThunk("requestSlice/receivedRequestsThunk", async (owner, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/receivedRequests/" + owner)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const updateRequestThunk = createAsyncThunk("requestSlice/updateRequestThunk", async ({ requestId, owner, status }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/updateRequest/" + requestId, { owner, status })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const deleteRequestThunk = createAsyncThunk("requestSlice/deleteRequestThunk", async ({ requestId, renter }, { rejectWithValue }) => {
    try {
        const myResult = await axios.delete(serverURL + "/deleteRequest/" + requestId + "/" + renter)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

const initialState = {
    sentRequests: [], // requests the logged in user sent
    receivedRequests: [], // requests for the logged in user's items
    message: null, // server response message
    isLoading: false,
    isError: false,
    isSuccess: false
}

const requestSlice = createSlice(
    {
        name: "requestSlice",
        initialState,
        reducers: {
            resetRequestStatus: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder

                    // send request
                    .addCase(addRequestThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(addRequestThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(addRequestThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // sent requests
                    .addCase(sentRequestsThunk.fulfilled, (state, action) => {
                        state.sentRequests = action.payload.sentRequests;
                    })

                    // received requests
                    .addCase(receivedRequestsThunk.fulfilled, (state, action) => {
                        state.receivedRequests = action.payload.receivedRequests;
                    })

                    // accept or reject
                    .addCase(updateRequestThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(updateRequestThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(updateRequestThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // cancel request
                    .addCase(deleteRequestThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(deleteRequestThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(deleteRequestThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { resetRequestStatus } = requestSlice.actions
export default requestSlice.reducer
