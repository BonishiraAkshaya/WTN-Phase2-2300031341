import StudentRegistration from "./components/StudentRegistration";
import UncontrolledForm from "./components/UncontrolledForm";
import "./App.css";

function App() {
  return (
    <div>
      <header className="header">
        <h1>Student Management System</h1>
        <p>Composable Components and Form Handling</p>
      </header>

      <main className="container">
        <StudentRegistration />
        <UncontrolledForm />
      </main>

      <footer>
        Exercise 18 - React Form Handling
      </footer>
    </div>
  );
}

export default App;