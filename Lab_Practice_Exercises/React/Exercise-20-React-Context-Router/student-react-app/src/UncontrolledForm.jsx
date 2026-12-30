import { useRef, useState } from "react";

function UncontrolledForm() {
  const nameRef = useRef(null);
  const [name, setName] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setName(nameRef.current.value.trim());
    nameRef.current.value = "";
  }

  return (
    <div className="card">
      <h2>Uncontrolled Form</h2>

      <form onSubmit={handleSubmit}>
        <label>Student Name</label>

        <input
          ref={nameRef}
          placeholder="Enter student name"
          required
        />

        <button type="submit">Submit</button>
      </form>

      {name && <p>Submitted Name: {name}</p>}
    </div>
  );
}

export default UncontrolledForm;