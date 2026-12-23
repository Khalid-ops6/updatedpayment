
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink as RouterLink, useNavigate } from "react-router-dom";
import { Button, Form, Input, Nav, NavItem, NavLink } from "reactstrap";
import { logout } from "../slice/userSlice.jsx";

export default function SideMenu() {
    const currentUser = useSelector((state) => state.user.currentUser);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [search, setSearch] = useState("");

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    const handleSearch = (e) => {
        e.preventDefault();
        navigate("/browse?search=" + encodeURIComponent(search.trim()));
        setSearch("");
    };

    return (
        <div>
            <Link to="/" className="logo">EasyRent</Link>

            <Form className="d-flex mt-3" role="search" onSubmit={handleSearch}>
                <Input
                    type="search"
                    placeholder="Search items"
                    aria-label="Search items"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="me-2"
                />
                <Button color="primary" type="submit">Go</Button>
            </Form>

            <Nav vertical pills className="mt-4">
                <NavItem>
                    <NavLink tag={RouterLink} to="/" end>Home</NavLink>
                </NavItem>
                <NavItem>
                    <NavLink tag={RouterLink} to="/browse">Browse</NavLink>
                </NavItem>
                <NavItem>
                    <NavLink tag={RouterLink} to="/nearby">Nearby</NavLink>
                </NavItem>
                <NavItem>
                    <NavLink tag={RouterLink} to="/items/new">Add Item</NavLink>
                </NavItem>
                <NavItem>
                    <NavLink tag={RouterLink} to="/my-listings">My Listings</NavLink>
                </NavItem>
                <NavItem>
                    <NavLink tag={RouterLink} to="/requests">Rental Requests</NavLink>
                </NavItem>
                <NavItem>
                    <NavLink tag={RouterLink} to="/about">About</NavLink>
                </NavItem>
            </Nav>

            <div className="mt-5">
                {currentUser.userName ? (
                    <div>
                        <p className="fw-bold">Hi, {currentUser.userName}</p>
                        <Button color="primary" outline size="sm" onClick={handleLogout}>
                            Logout
                        </Button>
                    </div>
                ) : (
                    <Button tag={Link} to="/login" color="primary" outline size="sm">
                        Login
                    </Button>
                )}
            </div>
        </div>
    );
}
