
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Container } from "reactstrap";
import { editItemThunk, loadItemThunk, resetItemStatus } from "../slice/itemSlice.jsx";
import ItemForm from "./ItemForm";

export default function EditItem() {
    const { id } = useParams();
    const item = useSelector((state) => state.myitem.itemToEdit);
    const currentUser = useSelector((state) => state.user.currentUser);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        dispatch(resetItemStatus());
        dispatch(loadItemThunk(id));
    }, [dispatch, id]);

    if (!currentUser.userName) {
        return <p>Please <Link to="/login">login</Link> to edit an item.</p>;
    }

    if (!item || item._id !== id) {
        return <p>Loading...</p>;
    }

    if (item.owner !== currentUser.userName) {
        return <p>Only the owner can edit this item.</p>;
    }

    const handleSave = async (values) => {
        const result = await dispatch(editItemThunk({
            itemId: id,
            itemData: { ...values, owner: currentUser.userName },
        }));
        if (editItemThunk.fulfilled.match(result)) {
            navigate("/my-listings");
        }
    };

    return (
        <Container className="col-lg-7 ms-0">
            <h2 className="mb-3">Edit Item</h2>
            <ItemForm initialValues={item} buttonText="Save Changes" onSave={handleSave} />
        </Container>
    );
}
