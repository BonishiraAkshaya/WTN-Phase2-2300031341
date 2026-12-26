import { useAuth } from "../context/AuthContext";

function Students() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h2>Student Dashboard</h2>
      <p>Welcome, {user.name}!</p>

      <h3>Student List</h3>
      <p>Akshaya - CSE</p>
      <p>Priya - ECE</p>
      <p>Rahul - IT</p>
    </div>
  );
}

export default Students;