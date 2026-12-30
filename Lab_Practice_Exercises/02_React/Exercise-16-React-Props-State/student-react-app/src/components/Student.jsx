function Student({ name, studentId, department, marks }) {
  return (
    <div className="card">
      <h2>Student Details</h2>

      <p>Name: {name}</p>
      <p>Student ID: {studentId}</p>
      <p>Department: {department}</p>
      <p>Marks: {marks}</p>

      <p className={marks >= 40 ? "pass" : "fail"}>
        Result: {marks >= 40 ? "Pass" : "Fail"}
      </p>
    </div>
  );
}

export default Student;