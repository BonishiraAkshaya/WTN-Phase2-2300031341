import './App.css';

function Welcome() {
  return (
    <div className="student-card">
      <h1>Student Management System</h1>
      <h2>Welcome to React</h2>

      <p><b>Name:</b> Bonishira Akshaya</p>
      <p><b>Student ID:</b> 2300031341</p>
      <p><b>Department:</b> CSE</p>
      <p><b>Training:</b> Wipro TalentNext Phase 2</p>

      <h3>React Setup Successful!</h3>
    </div>
  );
}

function App() {
  return <Welcome />;
}

export default App;