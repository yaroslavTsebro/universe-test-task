import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "../hooks";
import { register as registerThunk } from "../slices/authSlice";
import { Button, Card, Form, Container, Row, Col } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";
import ua from "../locales/ua";

const registerSchema = z.object({
  email: z.string().email(ua.register.emailError),
  password: z.string().min(6, ua.register.passwordError),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, error } = useAppSelector((s) => s.auth);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterForm) => {
    return dispatch(registerThunk(data));
  };

  useEffect(() => {
    if (user) {
      navigate("/login");
    }
  }, [user, navigate]);

  return (
    <Container fluid className="d-flex vh-100 justify-content-center align-items-center bg-light">
      <Row>
        <Col>
          <Card style={{ width: "400px" }} className="shadow">
            <Card.Body>
              <h3 className="text-center mb-4">{ua.register.title}</h3>
              <Form onSubmit={handleSubmit(onSubmit)}>
                <Form.Group className="mb-3">
                  <Form.Control
                    type="email"
                    placeholder={ua.register.emailPlaceholder}
                    {...register("email")}
                    isInvalid={!!errors.email}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email?.message}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Control
                    type="password"
                    placeholder={ua.register.passwordPlaceholder}
                    {...register("password")}
                    isInvalid={!!errors.password}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password?.message}
                  </Form.Control.Feedback>
                </Form.Group>

                {error && <p className="text-danger">{error}</p>}

                <Button type="submit" variant="primary" className="w-100" disabled={isSubmitting}>
                  {isSubmitting ? ua.register.buttonLoading : ua.register.button}
                </Button>

                <p className="text-center mt-3">
                  {ua.register.hasAccount} <Link to="/login">{ua.register.loginLink}</Link>
                </p>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
