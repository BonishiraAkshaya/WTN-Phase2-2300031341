import { useState } from "react";

function Counter({ render }) {
  const [count, setCount] = useState(0);

  return render(
    count,
    () => setCount((prev) => prev + 1),
    () => setCount(0)
  );
}

function RenderPropsDemo() {
  return (
    <div className="card">
      <h2>Render Props Example</h2>

      <Counter
        render={(count, increment, reset) => (
          <div>
            <p>Student Enrollment Count: {count}</p>

            <button onClick={increment}>
              Enroll Student
            </button>

            <button onClick={reset}>
              Reset
            </button>
          </div>
        )}
      />
    </div>
  );
}

export default RenderPropsDemo;