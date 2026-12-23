
import { Link } from "react-router-dom";
import { Badge, Card, CardBody, CardImg, CardText, CardTitle } from "reactstrap";

export default function ItemCard({ item }) {
    return (
        <Card tag={Link} to={"/items/" + item._id} className="h-100 text-decoration-none">
            {item.imageUrl ? (
                <CardImg top src={item.imageUrl} alt={item.name} />
            ) : (
                <div className="no-photo">No photo</div>
            )}
            <CardBody>
                <CardTitle tag="h5">{item.name}</CardTitle>
                <CardText className="text-muted">{item.locationName}</CardText>
                <span className="price">{item.pricePerDay} OMR / day</span>{" "}
                {!item.isAvailable && <Badge color="secondary">Not available</Badge>}
            </CardBody>
        </Card>
    );
}
