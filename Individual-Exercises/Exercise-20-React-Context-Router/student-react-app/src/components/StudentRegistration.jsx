import { useState } from "react";

const initialForm = {
  studentName: "",
  rollNumber: "",
  email: "",
  department: "",
  gender: ""
};

function StudentRegistration() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [student, setStudent] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};

    if (!form.studentName.trim()) {
      newErrors.studentName = "Student name is required";
    }

    if (!/^\d{10}$/.test(form.rollNumber)) {
      newErrors.rollNumber = "Enter a valid 10-digit roll number";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!form.department) {
      newErrors.department = "Select a department";
    }

    if (!form.gender) {
      newErrors.gender = "Select gender";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setStudent({ ...form });
      setForm(initialForm);
    } else {
      setStudent(null);
    }
  }

  return (
    <div className="card">
      <h2>Student Registration Form</h2>

      <form onSubmit={handleSubmit} noValidate>
        <label>Student Name</label>
        <input
          name="studentName"
          value={form.studentName}
          onChange={handleChange}
          placeholder="Enter student name"
        />
        <small className="error">{errors.studentName}</small>

        <label>Roll Number</label>
        <input
          name="rollNumber"
          value={form.rollNumber}
          onChange={handleChange}
          placeholder="Enter roll number"
        />
        <small className="error">{errors.rollNumber}</small>

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter email"
        />
        <small className="error">{errors.email}</small>

        <label>Department</label>
        <select
          name="department"
          value={form.department}
          onChange={handleChange}
        >
          <option value="">Select Department</option>
          <option value="CSE">CSE</option>
          <option value="ECE">ECE</option>
          <option value="EEE">EEE</option>
          <option value="IT">IT</option>
        </select>
        <small className="error">{errors.department}</small>

        <label>Gender</label>
        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
        >
          <option value="">Select Gender</option>
          <option value="Female">Female</option>
          <option value="Male">Male</option>
          <option value="Other">Other</option>
        </select>
        <small className="error">{errors.gender}</small>

        <button type="submit">Register Student</button>
      </form>

      {student && (
        <div className="success">
          <h3>Registration Successful!</h3>
          <p>Name: {student.studentName}</p>
          <p>Roll Number: {student.rollNumber}</p>
          <p>Email: {student.email}</p>
          <p>Department: {student.department}</p>
          <p>Gender: {student.gender}</p>
        </div>
      )}
    </div>
  );
}

export default StudentRegistration;