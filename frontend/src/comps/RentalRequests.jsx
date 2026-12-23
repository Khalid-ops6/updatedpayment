import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Alert, Badge, Button, Table } from "reactstrap";
import {
    deleteRequestThunk,
    receivedRequestsThunk,
    resetRequestStatus,
    sentRequestsThunk,
    updateRequestThunk,
} from "../slice/requestSlice.jsx";

const statusColor = {
    pending: "warning",
    accepted: "success",
    rejected: "danger",
};

const showDate = (date) => date.slice(0, 10);

export default function RentalRequests() {
    const { receivedRequests, sentRequests, isError, message } = useSelector((state) => state.request);
    const currentUser = useSelector((state) => state.user.currentUser);
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(resetRequestStatus());
        if (currentUser.userName) {
            dispatch(receivedRequestsThunk(currentUser.userName));
            dispatch(sentRequestsThunk(currentUser.userName));
        }
    }, [dispatch, currentUser.userName]);

    if (!currentUser.userName) {
        return <p>Please <Link to="/login">login</Link> to see your requests.</p>;
    }

    const handleUpdate = async (requestId, status) => {
        await dispatch(updateRequestThunk({ requestId, owner: currentUser.userName, status }));
        await dispatch(receivedRequestsThunk(currentUser.userName));
    };

    const handleCancel = async (requestId) => {
        await dispatch(deleteRequestThunk({ requestId, renter: currentUser.userName }));
        await dispatch(sentRequestsThunk(currentUser.userName));
    };

    return (
        <div>
            <h2 className="mb-3">Rental Requests</h2>

            {isError && <Alert color="danger">{message}</Alert>}

            <h4 className="mb-3">Requests for my items</h4>
            <Table striped bordered hover responsive className="bg-white">
                <thead className="table-dark">
                    <tr>
                        <th>ITEM</th>
                        <th>FROM</th>
                        <th>DATES</th>
                        <th>TOTAL</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                    </tr>
                </thead>

                <tbody>
                    {receivedRequests.map((request) => (
                        <tr key={request._id}>
                            <td>{request.itemName}</td>
                            <td>{request.renter}</td>
                            <td>{showDate(request.startDate)} to {showDate(request.endDate)}</td>
                            <td>
                                {request.totalPrice} OMR{" "}
                                {request.isPaid && <Badge color="success">Paid</Badge>}
                            </td>
                            <td>
                                <Badge color={statusColor[request.status]}>{request.status}</Badge>
                            </td>
                            <td>
                                {request.status === "pending" && (
                                    <div>
                                        <Button color="success" size="sm" className="me-2" onClick={() => handleUpdate(request._id, "accepted")}>
                                            Accept
                                        </Button>
                                        <Button color="danger" size="sm" onClick={() => handleUpdate(request._id, "rejected")}>
                                            Reject
                                        </Button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
            {receivedRequests.length === 0 && <p>No requests for your items yet.</p>}

            <h4 className="mt-4 mb-3">My requests</h4>
            <Table striped bordered hover responsive className="bg-white">
                <thead className="table-dark">
                    <tr>
                        <th>ITEM</th>
                        <th>OWNER</th>
                        <th>DATES</th>
                        <th>TOTAL</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                    </tr>
                </thead>

                <tbody>
                    {sentRequests.map((request) => (
                        <tr key={request._id}>
                            <td>{request.itemName}</td>
                            <td>{request.owner}</td>
                            <td>{showDate(request.startDate)} to {showDate(request.endDate)}</td>
                            <td>
                                {request.totalPrice} OMR{" "}
                                {request.isPaid && <Badge color="success">Paid</Badge>}
                            </td>
                            <td>
                                <Badge color={statusColor[request.status]}>{request.status}</Badge>
                            </td>
                            <td>
                                {request.status === "pending" && (
                                    <Button color="danger" size="sm" onClick={() => handleCancel(request._id)}>
                                        Cancel
                                    </Button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
            {sentRequests.length === 0 && <p>You have not sent any requests yet.</p>}
        </div>
    );
}