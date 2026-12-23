
import { useEffect } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Button, Col, FormGroup, Input, Label, Row, Spinner } from "reactstrap";
import * as yup from "yup";
import { getCategoriesThunk } from "../slice/itemSlice.jsx";

const conditions = ["New", "Like New", "Good", "Fair"];

const validationSchema = yup.object({
    name: yup
        .string()
        .trim()
        .required("Item name cannot be blank"),

    description: yup
        .string()
        .trim()
        .required("Description cannot be blank"),

    category: yup
        .string()
        .required("Please select a category!"),

    pricePerDay: yup
        .number()
        .typeError("Price must be a number")
        .positive("Price must be positive")
        .required("Price cannot be blank"),

    locationName: yup
        .string()
        .trim()
        .required("Location cannot be blank"),
});

export default function ItemForm({ initialValues, buttonText, onSave }) {
    const categories = useSelector((state) => state.myitem.categories);
    const { isLoading, isError, message } = useSelector((state) => state.myitem);
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getCategoriesThunk());
    }, [dispatch]);

    const handleSubmit = (values) => {
        onSave({
            name: values.name.trim(),
            description: values.description.trim(),
            category: values.category,
            pricePerDay: Number(values.pricePerDay),
            condition: values.condition,
            isAvailable: values.isAvailable,
            locationName: values.locationName.trim(),
            imageUrl: values.imageUrl,
            lat: values.lat ?? null,
            lng: values.lng ?? null,
        });
    };

    return (
        <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
        >
            {({ values, setFieldValue }) => {

                // Get Current Location
                const handleMap = (e) => {
                    const checked = e.target.checked;

                    if (!checked) {
                        setFieldValue("lat", null);
                        setFieldValue("lng", null);
                        return;
                    }

                    if (!navigator.geolocation) {
                        alert("Geolocation is not supported by your browser.");
                        return;
                    }

                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            setFieldValue("lat", position.coords.latitude);
                            setFieldValue("lng", position.coords.longitude);
                        },
                        (error) => {
                            console.error(error.message);
                            alert("Unable to retrieve your location. Please check location permissions.");
                            setFieldValue("lat", null);
                            setFieldValue("lng", null);
                        },
                        {
                            enableHighAccuracy: true,
                            timeout: 10000,
                            maximumAge: 0
                        }
                    );
                };

                return (
                    <Form className="card p-4">
                        {isError && <Alert color="danger">{message}</Alert>}

                        <FormGroup>
                            <Label for="name">Item Name</Label>
                            <Field id="name" name="name" type="text" className="form-control" />
                            <ErrorMessage name="name" component="p" className="text-danger" />
                        </FormGroup>

                        <FormGroup>
                            <Label for="description">Description</Label>
                            <Field id="description" name="description" as="textarea" rows="3" className="form-control" />
                            <ErrorMessage name="description" component="p" className="text-danger" />
                        </FormGroup>

                        <FormGroup>
                            <Label for="category">Category</Label>
                            <Field id="category" name="category" as="select" className="form-control">
                                <option value="">Select category</option>
                                {categories.map((category) => (
                                    <option key={category._id} value={category.name}>{category.name}</option>
                                ))}
                            </Field>
                            <ErrorMessage name="category" component="p" className="text-danger" />
                        </FormGroup>

                        <FormGroup>
                            <Label for="pricePerDay">Price per Day (OMR)</Label>
                            <Field id="pricePerDay" name="pricePerDay" type="number" min="0" step="any" className="form-control" />
                            <ErrorMessage name="pricePerDay" component="p" className="text-danger" />
                        </FormGroup>

                        <FormGroup>
                            <Label>Condition</Label>
                            <div>
                                {conditions.map((condition) => (
                                    <label key={condition} className="me-3">
                                        <Field type="radio" name="condition" value={condition} /> {condition}
                                    </label>
                                ))}
                            </div>
                        </FormGroup>

                        <FormGroup>
                            <label>
                                <Field type="checkbox" name="isAvailable" /> Available for rent
                            </label>
                        </FormGroup>

                        <FormGroup>
                            <Label for="locationName">Location</Label>
                            <Field id="locationName" name="locationName" type="text" className="form-control" />
                            <ErrorMessage name="locationName" component="p" className="text-danger" />
                        </FormGroup>

                        <FormGroup switch className="mb-2">
                            <Input
                                type="switch"
                                id="isMap"
                                checked={values.lat != null && values.lng != null}
                                onChange={handleMap}
                            />
                            <Label check for="isMap">Use my current location (for Nearby)</Label>
                        </FormGroup>

                        <FormGroup>
                            <Row>
                                <Col>
                                    <Input type="number" placeholder="Latitude" value={values.lat ?? ""} readOnly />
                                </Col>
                                <Col>
                                    <Input type="number" placeholder="Longitude" value={values.lng ?? ""} readOnly />
                                </Col>
                            </Row>
                        </FormGroup>

                        <FormGroup>
                            <Label for="imageUrl">Picture Link (optional)</Label>
                            <Field id="imageUrl" name="imageUrl" type="text" className="form-control" />
                        </FormGroup>

                        <FormGroup>
                            <Button color="primary" type="submit">
                                {isLoading ? <Spinner size="sm" /> : buttonText}
                            </Button>
                        </FormGroup>
                    </Form>
                );
            }}
        </Formik>
    );
}
