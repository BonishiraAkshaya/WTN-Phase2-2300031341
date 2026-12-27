import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:8081/students";

const initialForm = {
  studentName: "",
  department: "",
  email: "",
  marks: ""
};

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchStudents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(API_URL);
      setStudents(response.data);
    } catch {
      setError("Unable to load student records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const student = {
      ...form,
      marks: Number(form.marks)
    };

    try {
      if (editId !== null) {
        await axios.put(`${API_URL}/${editId}`, student);
        setMessage("Student updated successfully");
      } else {
        await axios.post(API_URL, student);
        setMessage("Student registered successfully");
      }

      setForm(initialForm);
      setEditId(null);
      await fetchStudents();
    } catch {
      setError("Unable to save student. Check the details.");
    }
  };

  const handleEdit = (student) => {
    setForm({
      studentName: student.studentName,
      department: student.department,
      email: student.email,
      marks: student.marks
    });

    setEditId(student.studentId);
    setMessage("");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;

    setError("");
    setMessage("");

    try {
      await axios.delete(`${API_URL}/${id}`);
      setMessage("Student deleted successfully");

      if (editId === id) {
        setEditId(null);
        setForm(initialForm);
      }

      await fetchStudents();
    } catch {
      setError("Unable to delete student.");
    }
  };

  const filteredStudents = students.filter((student) =>
    `${student.studentName} ${student.department} ${student.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="container">
      <h1>Student Management System</h1>

      <h2>
        {editId !== null ? "Update Student" : "Register Student"}
      </h2>

      <form onSubmit={handleSubmit}>
        <input
          name="studentName"
          placeholder="Student Name"
          value={form.studentName}
          onChange={handleChange}
          required
        />

        <input
          name="department"
          placeholder="Department"
          value={form.department}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="marks"
          placeholder="Marks"
          min="0"
          max="100"
          step="any"
          value={form.marks}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editId !== null ? "Update Student" : "Add Student"}
        </button>

        {editId !== null && (
          <button
            type="button"
            onClick={() => {
              setForm(initialForm);
              setEditId(null);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <h2>Student List</h2>

      <input
        className="search"
        placeholder="Search students..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading students...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Department</th>
              <th>Email</th>
              <th>Marks</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.studentId}>
                <td>{student.studentId}</td>
                <td>{student.studentName}</td>
                <td>{student.department}</td>
                <td>{student.email}</td>
                <td>{student.marks}</td>
                <td>
                  <button onClick={() => handleEdit(student)}>
                    Edit
                  </button>

                  <button
                    className="delete"
                    onClick={() => handleDelete(student.studentId)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan="6">No students found</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;