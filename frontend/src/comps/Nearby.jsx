
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Badge, Button, Col, Input, Label, Row, Spinner } from "reactstrap";
import { getItemsThunk } from "../slice/itemSlice.jsx";
import { getDistanceKm } from "../utils/distance.jsx";
import ItemCard from "./ItemCard";

export default function Nearby() {
    const myItems = useSelector((state) => state.myitem.items);
    const dispatch = useDispatch();
    const [myLocation, setMyLocation] = useState(null);
    const [locationError, setLocationError] = useState("");
    const [isLocating, setIsLocating] = useState(false);
    const [maxDistance, setMaxDistance] = useState("50");

    useEffect(() => {
        dispatch(getItemsThunk());
    }, [dispatch]);

    // Get Current Location
    const handleFindMe = () => {
        if (!navigator.geolocation) {
            setLocationError("Geolocation is not supported by your browser.");
            return;
        }

        setIsLocating(true);
        setLocationError("");

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setMyLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
                setIsLocating(false);
            },
            (error) => {
                console.error(error.message);
                setLocationError("Unable to retrieve your location. Please check location permissions.");
                setIsLocating(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    // items that have a location, with their distance from me, nearest first
    const nearItems = myLocation
        ? myItems
            .filter((item) => item.lat != null && item.lng != null)
            .map((item) => ({
                ...item,
                distance: getDistanceKm(myLocation.lat, myLocation.lng, item.lat, item.lng),
            }))
            .filter((item) => maxDistance === "all" || item.distance <= Number(maxDistance))
            .sort((a, b) => a.distance - b.distance)
        : [];

    return (
        <div>
            <h2 className="mb-3">Items Near Me</h2>

            <Row className="card p-3 mb-4 flex-row align-items-end">
                <Col md="6" className="mb-2 mb-md-0">
                    <Button color="primary" onClick={handleFindMe}>
                        {isLocating ? <Spinner size="sm" /> : myLocation ? "Update My Location" : "Find Items Near Me"}
                    </Button>
                </Col>
                <Col md="6">
                    <Label for="maxDistance">Show items within</Label>
                    <Input
                        id="maxDistance"
                        type="select"
                        value={maxDistance}
                        onChange={(e) => setMaxDistance(e.target.value)}
                    >
                        <option value="5">5 km</option>
                        <option value="10">10 km</option>
                        <option value="50">50 km</option>
                        <option value="200">200 km</option>
                        <option value="all">Any distance</option>
                    </Input>
                </Col>
            </Row>

            {locationError && <Alert color="danger">{locationError}</Alert>}

            {!myLocation && !locationError && (
                <p>Press "Find Items Near Me" and allow location access to see items around you.</p>
            )}

            {myLocation && (
                <div>
                    <div className="map-container mb-4">
                        <iframe
                            title="My location"
                            src={`https://maps.google.com/maps?q=${myLocation.lat},${myLocation.lng}&z=12&output=embed`}
                            width="100%"
                            height="250"
                            style={{ border: 0 }}
                            loading="lazy"
                        />
                    </div>

                    {nearItems.length === 0 && <p>No items found within this distance.</p>}

                    <Row>
                        {nearItems.map((item) => (
                            <Col key={item._id} sm="6" lg="3" className="mb-4">
                                <Badge color="primary" className="mb-2">
                                    {item.distance.toFixed(1)} km away
                                </Badge>
                                <ItemCard item={item} />
                            </Col>
                        ))}
                    </Row>
                </div>
            )}
        </div>
    );
}
