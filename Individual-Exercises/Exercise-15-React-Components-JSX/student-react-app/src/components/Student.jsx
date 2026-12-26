function Student() {
  const name = "Bonishira Akshaya";
  const studentId = "2300031341";
  const department = "CSE";
  const marks = 95;

  return (
    <div className="card">
      <h2>Student Details</h2>

      <p>Name: {name}</p>
      <p>Student ID: {studentId}</p>
      <p>Department: {department}</p>
      <p>Marks: {marks}</p>
      <p>Result: {marks >= 40 ? "Pass" : "Fail"}</p>
    </div>
  );
}

export default Student;