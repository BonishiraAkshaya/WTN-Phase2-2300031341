import { useState } from 'react';
import Header from './components/Header';
import Student from './components/Student';
import Course from './components/Course';
import './App.css';

function App() {
  const [marks, setMarks] = useState(75);

  return (
    <div>
      <Header
        title="Student Management System"
        subtitle="React Props and State"
      />

      <main className="container">
        <Student
          name="Bonishira Akshaya"
          studentId="2300031341"
          department="CSE"
          marks={marks}
        />

        <Student
          name="Sample Student"
          studentId="ST002"
          department="CSE"
          marks={35}
        />

        <div className="card">
          <h2>Update Student Marks</h2>

          <p>Current Marks: {marks}</p>

          <button onClick={() =>
            setMarks(prev => Math.min(prev + 5, 100))
          }>
            Increase Marks
          </button>

          <button onClick={() =>
            setMarks(prev => Math.max(prev - 5, 0))
          }>
            Decrease Marks
          </button>

          <button onClick={() => setMarks(75)}>
            Reset
          </button>
        </div>

        <Course
          courseName="Java Full Stack"
          credits={4}
        />
      </main>

      <footer>
        Exercise 16 - React Props and State
      </footer>
    </div>
  );
}

export default App;