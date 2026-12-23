
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Container } from "reactstrap";
import { addItemThunk, resetItemStatus } from "../slice/itemSlice.jsx";
import ItemForm from "./ItemForm";

export default function AddItem() {
    const currentUser = useSelector((state) => state.user.currentUser);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        dispatch(resetItemStatus());
    }, [dispatch]);

    if (!currentUser.userName) {
        return <p>Please <Link to="/login">login</Link> to add an item.</p>;
    }

    const initialValues = {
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

    const handleSave = async (values) => {
        const result = await dispatch(addItemThunk({
            ...values,
            owner: currentUser.userName,
        }));
        if (addItemThunk.fulfilled.match(result)) {
            navigate("/my-listings");
        }
    };

    return (
        <Container className="col-lg-7 ms-0">
            <h2 className="mb-3">Add an Item</h2>
            <ItemForm initialValues={initialValues} buttonText="Publish Item" onSave={handleSave} />
        </Container>
    );
}
