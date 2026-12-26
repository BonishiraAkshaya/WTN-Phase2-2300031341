import withLogger from "./withLogger";

function StudentList() {
  const students = [
    { id: 1, name: "Akshaya", department: "CSE" },
    { id: 2, name: "Priya", department: "ECE" },
    { id: 3, name: "Rahul", department: "IT" }
  ];

  return (
    <div className="card">
      <h2>Student List</h2>

      {students.map((student) => (
        <p key={student.id}>
          {student.name} - {student.department}
        </p>
      ))}
    </div>
  );
}

export default withLogger(StudentList);