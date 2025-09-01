import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import {
  fetchProjects,
  addProject,
  deleteProject,
  refreshProject,
  clearError,
} from "../slices/projectsSlice";
import { Button, Card, Form, Container, Row, Col, Table, Spinner } from "react-bootstrap";
import ua from "../locales/ua";

export default function ProjectsPage() {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((s) => s.projects);

  const [repoPath, setRepoPath] = useState("");

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  const handleAdd = () => {
    if (repoPath.trim()) {
      dispatch(addProject(repoPath));
      setRepoPath("");
    }
  };

  const handlePageReload = () => {
    window.location.reload();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRepoPath(e.target.value);
    if (error) {
      dispatch(clearError());
    }
  };

  return (
    <Container className="py-4">
      {/* Add project */}
      <Card className="mb-4 shadow-sm">
        <Card.Header>{ua.projects.addTitle}</Card.Header>
        <Card.Body>
          {error && (
            <div className="alert alert-danger mb-3" role="alert">
              {error}
            </div>
          )}
          <Row className="g-2">
            <Col md={9}>
              <Form.Control
                placeholder={ua.projects.addPlaceholder}
                value={repoPath}
                onChange={handleInputChange}
              />
            </Col>
            <Col md={3}>
              <Button onClick={handleAdd} className="w-100">
                {ua.projects.addButton}
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Project list */}
      <Card className="shadow-sm">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>{ua.projects.listTitle}</span>
          <Button variant="secondary" size="sm" onClick={handlePageReload}>
            🔄 {ua.projects.refresh}
          </Button>
        </Card.Header>
        <Card.Body>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" /> <span>{ua.projects.loading}</span>
            </div>
          ) : items.length === 0 ? (
            <p className="text-muted">{ua.projects.noProjects}</p>
          ) : (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>{ua.projects.owner}</th>
                  <th>{ua.projects.name}</th>
                  <th>{ua.projects.url}</th>
                  <th>{ua.projects.stars}</th>
                  <th>{ua.projects.forks}</th>
                  <th>{ua.projects.issues}</th>
                  <th>{ua.projects.status}</th>
                  <th>{ua.projects.actions}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.id}>
                    <td>{p.owner}</td>
                    <td>{p.name}</td>
                    <td>
                      <a href={p.url} target="_blank" rel="noopener noreferrer">
                        {ua.projects.repo}
                      </a>
                    </td>
                    <td>{p.stars}</td>
                    <td>{p.forks}</td>
                    <td>{p.openIssues}</td>
                    <td>{p.status}</td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => dispatch(refreshProject(p.id))}
                      >
                        {ua.projects.refresh}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => dispatch(deleteProject(p.id))}
                      >
                        {ua.projects.delete}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
