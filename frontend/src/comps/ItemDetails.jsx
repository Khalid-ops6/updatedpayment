import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Card, CardBody, CardImg, Col, FormGroup, Input, Label, Row, Spinner, Table } from "reactstrap";
import { deleteItemThunk, loadItemThunk } from "../slice/itemSlice.jsx";
import { addRequestThunk, resetRequestStatus } from "../slice/requestSlice.jsx";
import Payment from "./Payment";

export default function ItemDetails() {
    const { id } = useParams();
    const item = useSelector((state) => state.myitem.itemToEdit);
    const itemState = useSelector((state) => state.myitem);
    const requestState = useSelector((state) => state.request);
    const currentUser = useSelector((state) => state.user.currentUser);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [dateError, setDateError] = useState("");
    const [showPayment, setShowPayment] = useState(false);

    useEffect(() => {
        dispatch(resetRequestStatus());
        dispatch(loadItemThunk(id));
    }, [dispatch, id]);

    if (itemState.isError && !item) {
        return <p>Item not found.</p>;
    }

    if (!item || item._id !== id) {
        return <p>Loading...</p>;
    }

    const handleDelete = async () => {
        const result = await dispatch(deleteItemThunk({ itemId: item._id, owner: currentUser.userName }));
        if (deleteItemThunk.fulfilled.match(result)) {
            navigate("/my-listings");
        }
    };

    const today = new Date().toISOString().slice(0, 10);

    // check the request first, then open the payment window
    const handleRequest = () => {
        dispatch(resetRequestStatus());
        let error = "";
        if (!item.isAvailable) error = "This item is not available.";
        else if (!startDate || !endDate) error = "Please choose a start date and an end date.";
        else if (startDate < today) error = "The start date cannot be in the past.";
        else if (startDate >= endDate) error = "The start date must be before the end date.";
        setDateError(error);
        setShowPayment(error === "");
    };

    // the request is sent only after the payment is accepted
    const handlePaid = async () => {
        const result = await dispatch(addRequestThunk({
            itemId: item._id,
            renter: currentUser.userName,
            startDate,
            endDate,
            isPaid: true,
        }));
        setShowPayment(false);
        if (addRequestThunk.fulfilled.match(result)) {
            setStartDate("");
            setEndDate("");
        }
    };

    return (
        <Row>
            <Col lg="8" className="mb-4">
                <Card>
                    {item.imageUrl ? (
                        <CardImg top src={item.imageUrl} alt={item.name} style={{ height: "340px" }} />
                    ) : (
                        <div className="no-photo">No photo</div>
                    )}
                    <CardBody>
                        <h2>{item.name}</h2>
                        <h4 className="price">{item.pricePerDay} OMR / day</h4>
                        <p>{item.description}</p>

                        <Table borderless size="sm">
                            <tbody>
                                <tr><th>Category</th><td>{item.category}</td></tr>
                                <tr><th>Condition</th><td>{item.condition}</td></tr>
                                <tr><th>Location</th><td>{item.locationName}</td></tr>
                                <tr><th>Owner</th><td>{item.owner}</td></tr>
                                <tr><th>Available</th><td>{item.isAvailable ? "Yes" : "No"}</td></tr>
                            </tbody>
                        </Table>
                    </CardBody>
                </Card>
            </Col>

            <Col lg="4">
                <Card className="p-4">
                    {!currentUser.userName ? (
                        <div>
                            <h4>Request to Rent</h4>
                            <p>Please <Link to="/login">login</Link> to rent this item.</p>
                        </div>
                    ) : item.owner === currentUser.userName ? (
                        <div>
                            <h4>This is your item</h4>
                            {itemState.isError && <Alert color="danger">{itemState.message}</Alert>}
                            <Button tag={Link} to={"/items/" + item._id + "/edit"} color="primary" className="me-2">
                                Edit
                            </Button>
                            <Button color="danger" onClick={handleDelete}>
                                Delete
                            </Button>
                        </div>
                    ) : (
                        <div>
                            <h4>Request to Rent</h4>
                            {dateError && <Alert color="danger">{dateError}</Alert>}
                            {requestState.isError && <Alert color="danger">{requestState.message}</Alert>}
                            {requestState.isSuccess && <Alert color="success">{requestState.message}</Alert>}
                            <FormGroup>
                                <Label for="startDate">Start Date</Label>
                                <Input
                                    id="startDate"
                                    type="date"
                                    min={today}
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                />
                            </FormGroup>
                            <FormGroup>
                                <Label for="endDate">End Date</Label>
                                <Input
                                    id="endDate"
                                    type="date"
                                    min={startDate || today}
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                            </FormGroup>
                            <Button color="primary" onClick={handleRequest}>
                                {requestState.isLoading ? <Spinner size="sm" /> : "Send Request"}
                            </Button>
                            <Payment
                                isOpen={showPayment}
                                onClose={() => setShowPayment(false)}
                                onPaid={handlePaid}
                                item={item}
                                startDate={startDate}
                                endDate={endDate}
                                isLoading={requestState.isLoading}
                            />
                        </div>
                    )}
                </Card>
            </Col>
        </Row>
    );
}