
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Button, Col, Row } from "reactstrap";
import { getItemsThunk } from "../slice/itemSlice.jsx";
import ItemCard from "./ItemCard";

export default function Home() {
    const myItems = useSelector((state) => state.myitem.items);
    const currentUser = useSelector((state) => state.user.currentUser);
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getItemsThunk());
    }, [dispatch]);

    return (
        <div>
            <div className="hero p-5 mb-4">
                <h1 className="fw-bold">Hi {currentUser.userName || "there"}, what do you want to rent today?</h1>
                <p>Rent cameras, bikes, tools and more from people near you.</p>
                <Button tag={Link} to="/browse" color="primary">Browse Items</Button>
            </div>

            <Link to="/items/new" className="add-card p-4 mb-4">
                <h5 className="fw-bold">+ Add an item</h5>
                <span className="text-dark">Have something you don't use every day? Rent it out.</span>
            </Link>

            <h3 className="mb-3">Recently Added</h3>
            <Row>
                {myItems.slice(0, 4).map((item) => (
                    <Col key={item._id} sm="6" lg="3" className="mb-4">
                        <ItemCard item={item} />
                    </Col>
                ))}
            </Row>
        </div>
    );
}
