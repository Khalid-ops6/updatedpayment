import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Server address: online it comes from VITE_API_URL, on my computer it is localhost:5000
const serverURL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const getItemsThunk = createAsyncThunk("itemSlice/getItemsThunk", async (_, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/allItems")
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const getCategoriesThunk = createAsyncThunk("itemSlice/getCategoriesThunk", async (_, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/allCategories")
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const itemsByUserThunk = createAsyncThunk("itemSlice/itemsByUserThunk", async (owner, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/getItems/" + owner)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const loadItemThunk = createAsyncThunk("itemSlice/loadItemThunk", async (itemId, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/loadItem/" + itemId)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const addItemThunk = createAsyncThunk("itemSlice/addItemThunk", async (itemData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/addItem", itemData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const editItemThunk = createAsyncThunk("itemSlice/editItemThunk", async ({ itemId, itemData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/editItem/" + itemId, itemData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const deleteItemThunk = createAsyncThunk("itemSlice/deleteItemThunk", async ({ itemId, owner }, { rejectWithValue }) => {
    try {
        const myResult = await axios.delete(serverURL + "/deleteItem/" + itemId + "/" + owner)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

const initialState = {
    items: [], // all items from the items collection
    categories: [], // all categories from the categories collection
    itemsByUser: [], // items of the logged in user
    itemToEdit: null, // one item for the details and edit pages
    message: null, // server response message
    isLoading: false,
    isError: false,
    isSuccess: false
}

const itemSlice = createSlice(
    {
        name: "itemSlice",
        initialState,
        reducers: {
            resetItemStatus: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder

                    // all items
                    .addCase(getItemsThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(getItemsThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.items = action.payload.allItems;
                    })
                    .addCase(getItemsThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // all categories
                    .addCase(getCategoriesThunk.fulfilled, (state, action) => {
                        state.categories = action.payload.allCategories;
                    })

                    // items by user
                    .addCase(itemsByUserThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(itemsByUserThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.itemsByUser = action.payload.userItems;
                    })
                    .addCase(itemsByUserThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // load item
                    .addCase(loadItemThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                        state.itemToEdit = null;
                    })
                    .addCase(loadItemThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.itemToEdit = action.payload.itemToEdit;
                    })
                    .addCase(loadItemThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // add item
                    .addCase(addItemThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(addItemThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(addItemThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // edit item
                    .addCase(editItemThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(editItemThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                        state.itemToEdit = null;
                    })
                    .addCase(editItemThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // delete item
                    .addCase(deleteItemThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(deleteItemThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(deleteItemThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { resetItemStatus } = itemSlice.actions
export default itemSlice.reducer
