import { Card, CardBody, CardText, CardTitle, Col, Row, Table } from "reactstrap";

const team = [
    { name: "Yahya Akram AL-Balushi", role: "Backend and Docker" },
    { name: "Khalid Said AL-Noufli", role: "Frontend, testing and Figma" },
];

const aiTools = [
    {
        tool: "Claude (Anthropic)",
        purpose: "Helped write the backend, Redux, Nearby page, tests, Docker files, README and About page, and explained the steps.",
    },
];

const references = [
    { name: "React", link: "https://react.dev" },
    { name: "Redux Toolkit", link: "https://redux-toolkit.js.org" },
    { name: "Reactstrap", link: "https://reactstrap.github.io" },
    { name: "Formik", link: "https://formik.org" },
    { name: "Express", link: "https://expressjs.com" },
    { name: "Mongoose", link: "https://mongoosejs.com" },
    { name: "Vitest", link: "https://vitest.dev" },
    { name: "Docker", link: "https://docs.docker.com" },
    { name: "MDN Geolocation API", link: "https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API" },
];

export default function About() {
    return (
        <div>
            <h2>About EasyRent</h2>
            <p>EasyRent lets people rent everyday items from others near them.</p>

            <h4 className="mt-4 mb-3">About the Developers</h4>
            <Row>
                {team.map((person) => (
                    <Col key={person.name} md="6" className="mb-3">
                        <Card>
                            <CardBody>
                                <CardTitle tag="h5">{person.name}</CardTitle>
                                <CardText className="text-muted">{person.role}</CardText>
                            </CardBody>
                        </Card>
                    </Col>
                ))}
            </Row>

            <h4 className="mt-4 mb-3">AI Tools</h4>
            <Table bordered responsive>
                <thead>
                    <tr>
                        <th>Tool</th>
                        <th>Used for</th>
                    </tr>
                </thead>
                <tbody>
                    {aiTools.map((ai) => (
                        <tr key={ai.tool}>
                            <td>{ai.tool}</td>
                            <td>{ai.purpose}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <h4 className="mt-4 mb-3">References</h4>
            <ul>
                {references.map((reference) => (
                    <li key={reference.link}>
                        <a href={reference.link} target="_blank" rel="noreferrer">{reference.name}</a>
                    </li>
                ))}
            </ul>
        </div>
    );
}
