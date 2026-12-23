
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Alert, Button, Table } from "reactstrap";
import { deleteItemThunk, itemsByUserThunk } from "../slice/itemSlice.jsx";

export default function MyListings() {
    const myItems = useSelector((state) => state.myitem.itemsByUser);
    const { isError, message } = useSelector((state) => state.myitem);
    const currentUser = useSelector((state) => state.user.currentUser);
    const dispatch = useDispatch();

    useEffect(() => {
        if (currentUser.userName) {
            dispatch(itemsByUserThunk(currentUser.userName));
        }
    }, [dispatch, currentUser.userName]);

    if (!currentUser.userName) {
        return <p>Please <Link to="/login">login</Link> to see your listings.</p>;
    }

    const handleDelete = async (itemId) => {
        await dispatch(deleteItemThunk({ itemId, owner: currentUser.userName }));
        await dispatch(itemsByUserThunk(currentUser.userName));
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>My Listings</h2>
                <Button tag={Link} to="/items/new" color="primary">+ Add Item</Button>
            </div>

            {isError && <Alert color="danger">{message}</Alert>}

            <Table striped bordered hover responsive className="bg-white">
                <thead className="table-dark">
                    <tr>
                        <th>NAME</th>
                        <th>CATEGORY</th>
                        <th>PRICE / DAY</th>
                        <th>AVAILABLE</th>
                        <th>ACTION</th>
                    </tr>
                </thead>

                <tbody>
                    {myItems.map((item) => (
                        <tr key={item._id}>
                            <td><Link to={"/items/" + item._id}>{item.name}</Link></td>
                            <td>{item.category}</td>
                            <td>{item.pricePerDay} OMR</td>
                            <td>{item.isAvailable ? "Yes" : "No"}</td>
                            <td>
                                <Link
                                    className="btn btn-primary btn-sm me-2"
                                    to={"/items/" + item._id + "/edit"}
                                >
                                    Edit
                                </Link>
                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => handleDelete(item._id)}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            {myItems.length === 0 && <p>You have no items yet.</p>}
        </div>
    );
}
