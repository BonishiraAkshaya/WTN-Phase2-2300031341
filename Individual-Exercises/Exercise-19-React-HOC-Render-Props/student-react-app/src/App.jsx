import StudentList from "./components/StudentList";
import CourseList from "./components/CourseList";
import RenderPropsDemo from "./components/RenderPropsDemo";
import "./App.css";

function App() {
  return (
    <div>
      <header className="header">
        <h1>Student Management System</h1>
        <p>Higher Order Components and Render Props</p>
      </header>

      <main className="container">
        <StudentList />
        <CourseList />
        <RenderPropsDemo />
      </main>

      <footer className="footer">
        Exercise 19 - HOC and Render Props
      </footer>
    </div>
  );
}

export default App;