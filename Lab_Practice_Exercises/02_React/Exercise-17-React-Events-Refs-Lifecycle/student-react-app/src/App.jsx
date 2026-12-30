import { useState } from 'react';
import StudentForm from './components/StudentForm';
import LifecycleDemo from './components/LifecycleDemo';
import './App.css';

function App() {
  const [showLifecycle, setShowLifecycle] = useState(true);

  return (
    <div>
      <header className="header">
        <h1>Student Management System</h1>
        <p>React Events, Refs and Lifecycle</p>
      </header>

      <main className="container">
        <StudentForm />

        <div className="card">
          <h2>Lifecycle Controls</h2>

          <button
            onClick={() => setShowLifecycle(prev => !prev)}
          >
            {showLifecycle ? 'Hide Component' : 'Show Component'}
          </button>
        </div>

        {showLifecycle && <LifecycleDemo />}
      </main>

      <footer>
        Exercise 17 - React Events, Refs and Lifecycle
      </footer>
    </div>
  );
}

export default App;