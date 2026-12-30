import withLogger from "./withLogger";
function CourseList() {
  const courses = [
    { id: 1, name: "Java Programming" },
    { id: 2, name: "Spring Boot" },
    { id: 3, name: "React JS" }
  ];

  return (
    <div className="card">
      <h2>Course List</h2>

      {courses.map((course) => (
        <p key={course.id}>{course.name}</p>
      ))}
    </div>
  );
}

export default withLogger(CourseList);