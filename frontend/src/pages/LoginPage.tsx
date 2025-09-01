import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "../hooks";
import { login } from "../slices/authSlice";
import { useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button, Card, Form, Container, Row, Col } from "react-bootstrap";
import ua from "../locales/ua";

const loginSchema = z.object({
  email: z.string().email(ua.login.emailError),
  password: z.string().min(1, ua.login.passwordError),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token, error } = useAppSelector((s) => s.auth);

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginForm) => {
    return dispatch(login(data));
  };

  useEffect(() => {
    if (token) {
      navigate("/projects");
    }
  }, [token, navigate]);

  return (
    <Container fluid className="d-flex vh-100 justify-content-center align-items-center bg-light">
      <Row>
        <Col>
          <Card style={{ width: "400px" }} className="shadow">
            <Card.Body>
              <h3 className="text-center mb-4">{ua.login.title}</h3>
              <Form onSubmit={handleSubmit(onSubmit)}>
                <Form.Group className="mb-3">
                  <Form.Control
                    type="email"
                    placeholder={ua.login.emailPlaceholder}
                    {...formRegister("email")}
                    isInvalid={!!errors.email}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email?.message}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Control
                    type="password"
                    placeholder={ua.login.passwordPlaceholder}
                    {...formRegister("password")}
                    isInvalid={!!errors.password}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password?.message}
                  </Form.Control.Feedback>
                </Form.Group>

                {error && <p className="text-danger">{error}</p>}

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? ua.login.buttonLoading : ua.login.button}
                </Button>

                <p className="text-center mt-3">
                  {ua.login.noAccount}{" "}
                  <Link to="/register">{ua.login.registerLink}</Link>
                </p>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}