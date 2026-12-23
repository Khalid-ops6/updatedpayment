
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import { Col, Container, Row } from "reactstrap";
import { Route, Routes } from "react-router-dom";
import SideMenu from "./comps/SideMenu";
import Home from "./comps/Home";
import BrowseItems from "./comps/BrowseItems";
import ItemDetails from "./comps/ItemDetails";
import AddItem from "./comps/AddItem";
import EditItem from "./comps/EditItem";
import MyListings from "./comps/MyListings";
import RentalRequests from "./comps/RentalRequests";
import Login from "./comps/Login";
import Register from "./comps/Register";
import About from "./comps/About";
import Nearby from "./comps/Nearby";

function App() {
    return (
        <Container fluid className="min-vh-100">
            <Row className="min-vh-100">
                <Col md="3" lg="2" className="side-menu p-3">
                    <SideMenu />
                </Col>

                <Col md="9" lg="10" className="page p-4">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/browse" element={<BrowseItems />} />
                        <Route path="/nearby" element={<Nearby />} />
                        <Route path="/items/new" element={<AddItem />} />
                        <Route path="/items/:id" element={<ItemDetails />} />
                        <Route path="/items/:id/edit" element={<EditItem />} />
                        <Route path="/my-listings" element={<MyListings />} />
                        <Route path="/requests" element={<RentalRequests />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/about" element={<About />} />
                    </Routes>
                </Col>
            </Row>
        </Container>
    );
}

export default App;
