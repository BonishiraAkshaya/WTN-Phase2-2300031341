import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Students from "./pages/Students";
import Courses from "./pages/Courses";
import About from "./pages/About";
import Login from "./pages/Login";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <header className="header">
          <h1>Student Management System</h1>
          <p>Context API and React Router</p>
        </header>

        <Navbar />

        <main className="container">
          <Routes>
            <Route path="/" element={<Home />} />

            <Route
              path="/students"
              element={
                <ProtectedRoute>
                  <Students />
                </ProtectedRoute>
              }
            />

            <Route path="/courses" element={<Courses />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </main>

        <footer className="footer">
          Exercise 20 - Context API and React Router
        </footer>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;