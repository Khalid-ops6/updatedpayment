
import { useEffect } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Container, FormGroup, Label, Spinner } from "reactstrap";
import * as yup from "yup";
import { loginThunk, resetStatus } from "../slice/userSlice.jsx";

const validationSchema = yup.object({
    email: yup
        .string()
        .email("Please enter a valid email")
        .required("Email cannot be blank"),

    password: yup
        .string()
        .required("Password cannot be blank"),
});

export default function Login() {
    const { isLoading, isError, message } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        dispatch(resetStatus());
    }, [dispatch]);

    const initialValues = {
        email: "",
        password: "",
    };

    const handleLogin = async (values, { resetForm }) => {
        const result = await dispatch(loginThunk(values));
        if (loginThunk.fulfilled.match(result)) {
            resetForm();
            navigate("/");
        }
    };

    return (
        <Container className="col-md-6 col-lg-4 mt-5">
            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleLogin}
            >
                <Form className="card p-4">
                    <h2 className="mb-3">Login</h2>

                    {isError && <Alert color="danger">{message}</Alert>}

                    <FormGroup>
                        <Label for="email">Email</Label>
                        <Field id="email" name="email" type="email" className="form-control" />
                        <ErrorMessage name="email" component="p" className="text-danger" />
                    </FormGroup>

                    <FormGroup>
                        <Label for="password">Password</Label>
                        <Field id="password" name="password" type="password" className="form-control" />
                        <ErrorMessage name="password" component="p" className="text-danger" />
                    </FormGroup>

                    <FormGroup>
                        <Button color="primary" type="submit">
                            {isLoading ? <Spinner size="sm" /> : "Login"}
                        </Button>
                    </FormGroup>

                    <p>No account? <Link to="/register">Register</Link></p>
                </Form>
            </Formik>
        </Container>
    );
}
