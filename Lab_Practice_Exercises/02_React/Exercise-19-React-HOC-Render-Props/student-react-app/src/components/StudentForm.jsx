import { useState, useRef, useEffect } from 'react';

function StudentForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [students, setStudents] = useState([]);

  const nameRef = useRef(null);

  useEffect(() => {
    nameRef.current.focus();
    console.log('StudentForm mounted');

    return () => {
      console.log('StudentForm unmounted');
    };
  }, []);

  useEffect(() => {
    document.title = `Students Registered: ${students.length}`;
  }, [students.length]);

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim() || !email.trim()) {
      alert('Please enter all details');
      return;
    }

    const student = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      department
    };

    setStudents(prev => [...prev, student]);

    setName('');
    setEmail('');
    setDepartment('CSE');
    nameRef.current.focus();
  }

  return (
    <div className="card">
      <h2>Student Registration</h2>

      <form onSubmit={handleSubmit}>
        <label>Student Name</label>
        <input
          ref={nameRef}
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Enter student name"
          required
        />

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter email"
          required
        />

        <label>Department</label>
        <select
          value={department}
          onChange={e => setDepartment(e.target.value)}
        >
          <option>CSE</option>
          <option>ECE</option>
          <option>EEE</option>
          <option>IT</option>
        </select>

        <button type="submit">Register Student</button>

        <button
          type="button"
          onClick={() => nameRef.current.focus()}
        >
          Focus Name
        </button>
      </form>

      <h3>Registered Students: {students.length}</h3>

      {students.map(student => (
        <div className="student-record" key={student.id}>
          <p>Name: {student.name}</p>
          <p>Email: {student.email}</p>
          <p>Department: {student.department}</p>
        </div>
      ))}
    </div>
  );
}

export default StudentForm;