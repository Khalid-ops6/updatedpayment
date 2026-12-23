
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Col, Input, Row } from "reactstrap";
import { getCategoriesThunk, getItemsThunk } from "../slice/itemSlice.jsx";
import ItemCard from "./ItemCard";

export default function BrowseItems() {
    const myItems = useSelector((state) => state.myitem.items);
    const categories = useSelector((state) => state.myitem.categories);
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();
    const search = searchParams.get("search") || "";
    const [category, setCategory] = useState("");

    useEffect(() => {
        dispatch(getItemsThunk());
        dispatch(getCategoriesThunk());
    }, [dispatch]);

    const shownItems = myItems.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) &&
        (category === "" || item.category === category)
    );

    return (
        <div>
            <h2 className="mb-3">Browse Items</h2>

            <Row className="card p-3 mb-4 flex-row">
                <Col md="8" className="mb-2 mb-md-0">
                    <Input
                        type="text"
                        placeholder="Search by name"
                        value={search}
                        onChange={(e) => setSearchParams(e.target.value ? { search: e.target.value } : {}, { replace: true })}
                    />
                </Col>
                <Col md="4">
                    <Input
                        type="select"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="">All categories</option>
                        {categories.map((c) => (
                            <option key={c._id} value={c.name}>{c.name}</option>
                        ))}
                    </Input>
                </Col>
            </Row>

            {shownItems.length === 0 && <p>No items found.</p>}

            <Row>
                {shownItems.map((item) => (
                    <Col key={item._id} sm="6" lg="3" className="mb-4">
                        <ItemCard item={item} />
                    </Col>
                ))}
            </Row>
        </div>
    );
}
