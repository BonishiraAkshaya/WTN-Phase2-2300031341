import Header from './components/Header';
import Student from './components/Student';
import Course from './components/Course';
import './App.css';

function App() {
  return (
    <div>
      <Header />

      <main className="container">
        <Student />
        <Course />
      </main>

      <footer>
        Exercise 15 - React Components and JSX
      </footer>
    </div>
  );
}

export default App;