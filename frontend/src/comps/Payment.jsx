import { ErrorMessage, Field, Form, Formik } from "formik";
import { Alert, Button, Col, FormGroup, Label, Modal, ModalBody, ModalHeader, Row, Spinner } from "reactstrap";
import * as yup from "yup";

// the card works until the end of its expiry month
const isNotExpired = (value) => {
    const [month, year] = (value || "").split("/").map(Number);
    return new Date(2000 + year, month, 1) > new Date();
};

const validationSchema = yup.object({
    cardName: yup
        .string()
        .trim()
        .required("Name on card cannot be blank"),

    cardNumber: yup
        .string()
        .transform((value) => value.replace(/\s/g, ""))
        .matches(/^\d{16}$/, "Card number must be 16 digits")
        .required("Card number cannot be blank"),

    expiry: yup
        .string()
        .matches(/^(0[1-9]|1[0-2])\/\d{2}$/, "Expiry must be MM/YY")
        .test("not-expired", "This card is expired", isNotExpired)
        .required("Expiry cannot be blank"),

    cvv: yup
        .string()
        .matches(/^\d{3}$/, "CVV must be 3 digits")
        .required("CVV cannot be blank"),
});

const initialValues = {
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
};

// Dummy payment: the card details are only checked here, they are never sent or saved
export default function Payment({ isOpen, onClose, onPaid, item, startDate, endDate, isLoading }) {
    const days = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24);
    const totalPrice = days * item.pricePerDay;

    // the window cannot be closed while the request is being sent
    const handleClose = () => {
        if (!isLoading) onClose();
    };

    return (
        <Modal isOpen={isOpen} toggle={handleClose} centered>
            <ModalHeader toggle={handleClose}>Payment</ModalHeader>
            <ModalBody>
                <Alert color="warning">
                    Demo payment. No real money is taken. Do not enter a real card, use 4242 4242 4242 4242.
                </Alert>

                <p className="mb-1 fw-bold">{item.name}</p>
                <p className="mb-1">{startDate} to {endDate}</p>
                <p>
                    {days} {days === 1 ? "day" : "days"} × {item.pricePerDay} OMR ={" "}
                    <span className="price">{totalPrice} OMR</span>
                </p>

                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={() => onPaid()}
                >
                    <Form autoComplete="off">
                        <FormGroup>
                            <Label for="cardName">Name on Card</Label>
                            <Field id="cardName" name="cardName" type="text" className="form-control" />
                            <ErrorMessage name="cardName" component="p" className="text-danger" />
                        </FormGroup>

                        <FormGroup>
                            <Label for="cardNumber">Card Number</Label>
                            <Field id="cardNumber" name="cardNumber" type="text" inputMode="numeric" maxLength="19" placeholder="4242 4242 4242 4242" className="form-control" />
                            <ErrorMessage name="cardNumber" component="p" className="text-danger" />
                        </FormGroup>

                        <Row>
                            <Col>
                                <FormGroup>
                                    <Label for="expiry">Expiry</Label>
                                    <Field id="expiry" name="expiry" type="text" maxLength="5" placeholder="MM/YY" className="form-control" />
                                    <ErrorMessage name="expiry" component="p" className="text-danger" />
                                </FormGroup>
                            </Col>
                            <Col>
                                <FormGroup>
                                    <Label for="cvv">CVV</Label>
                                    <Field id="cvv" name="cvv" type="text" inputMode="numeric" maxLength="3" placeholder="123" className="form-control" />
                                    <ErrorMessage name="cvv" component="p" className="text-danger" />
                                </FormGroup>
                            </Col>
                        </Row>

                        <Button color="primary" type="submit" className="me-2" disabled={isLoading}>
                            {isLoading ? <Spinner size="sm" /> : `Pay ${totalPrice} OMR`}
                        </Button>
                        <Button color="secondary" outline type="button" onClick={handleClose} disabled={isLoading}>
                            Cancel
                        </Button>
                    </Form>
                </Formik>
            </ModalBody>
        </Modal>
    );
}