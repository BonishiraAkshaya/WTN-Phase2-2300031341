import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Outlet,
  useParams,
  useNavigate
} from "react-router-dom";

const students = [
  { id: 101, name: "Akshaya", department: "CSE" },
  { id: 102, name: "Priya", department: "ECE" },
  { id: 103, name: "Rahul", department: "IT" }
];

function Home() {
  return <h2>Welcome to Student Management System</h2>;
}

function Students() {
  return (
    <div>
      <h2>Student List</h2>

      {students.map((student) => (
        <p key={student.id}>
          <Link to={`${student.id}`}>
            {student.name}
          </Link>
        </p>
      ))}

      <Outlet />
    </div>
  );
}

function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const student = students.find(
    (s) => s.id === Number(id)
  );

  if (!student) {
    return <p>Student not found</p>;
  }

  return (
    <div>
      <h3>Student Details</h3>
      <p>Student ID: {student.id}</p>
      <p>Name: {student.name}</p>
      <p>Department: {student.department}</p>

      <button onClick={() => navigate("/students")}>
        Back to Student List
      </button>
    </div>
  );
}

function About() {
  return <h2>About Student Management System</h2>;
}

function App() {
  return (
    <BrowserRouter>
      <h1>Student Management System</h1>

      <nav>
        <Link to="/">Home</Link> |{" "}
        <Link to="/students">Students</Link> |{" "}
        <Link to="/about">About</Link>
      </nav>

      <hr />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/students" element={<Students />}>
          <Route path=":id" element={<StudentDetails />} />
        </Route>

        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;