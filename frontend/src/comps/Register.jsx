
import { useEffect } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Alert, Button, Container, FormGroup, Label, Spinner } from "reactstrap";
import * as yup from "yup";
import { registerThunk, resetStatus } from "../slice/userSlice.jsx";

const validationSchema = yup.object({
    userName: yup
        .string()
        .trim()
        .required("Name cannot be blank"),

    email: yup
        .string()
        .email("Please enter a valid email")
        .required("Email cannot be blank"),

    password: yup
        .string()
        .min(6, "Password must be at least 6 characters")
        .required("Password cannot be blank"),

    confPassword: yup
        .string()
        .oneOf([yup.ref("password")], "Passwords do not match")
        .required("Please confirm your password"),
});

export default function Register() {
    const { isLoading, isError, isSuccess, message } = useSelector((state) => state.user);
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(resetStatus());
    }, [dispatch]);

    const initialValues = {
        userName: "",
        email: "",
        password: "",
        confPassword: "",
    };

    const handleRegister = async (values, { resetForm }) => {
        const result = await dispatch(registerThunk({
            userName: values.userName.trim(),
            email: values.email,
            password: values.password,
        }));
        if (registerThunk.fulfilled.match(result)) {
            resetForm();
        }
    };

    return (
        <Container className="col-md-6 col-lg-4 mt-5">
            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleRegister}
            >
                <Form className="card p-4">
                    <h2 className="mb-3">Create Account</h2>

                    {isError && <Alert color="danger">{message}</Alert>}
                    {isSuccess && message && (
                        <Alert color="success">
                            {message} You can now <Link to="/login">login</Link>.
                        </Alert>
                    )}

                    <FormGroup>
                        <Label for="userName">Name</Label>
                        <Field id="userName" name="userName" type="text" className="form-control" />
                        <ErrorMessage name="userName" component="p" className="text-danger" />
                    </FormGroup>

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
                        <Label for="confPassword">Confirm Password</Label>
                        <Field id="confPassword" name="confPassword" type="password" className="form-control" />
                        <ErrorMessage name="confPassword" component="p" className="text-danger" />
                    </FormGroup>

                    <FormGroup>
                        <Button color="primary" type="submit">
                            {isLoading ? <Spinner size="sm" /> : "Register"}
                        </Button>
                    </FormGroup>

                    <p>Already have an account? <Link to="/login">Login</Link></p>
                </Form>
            </Formik>
        </Container>
    );
}
