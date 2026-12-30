import { Component } from 'react';

class Course extends Component {
  state = {
    enrolledStudents: 0
  };

  render() {
    return (
      <div className="card">
        <h2>Course Enrollment</h2>

        <p>Course: {this.props.courseName}</p>
        <p>Credits: {this.props.credits}</p>
        <p>Enrolled Students: {this.state.enrolledStudents}</p>

        <button onClick={() =>
          this.setState(prev => ({
            enrolledStudents: prev.enrolledStudents + 1
          }))
        }>
          Enroll Student
        </button>

        <button onClick={() =>
          this.setState({ enrolledStudents: 0 })
        }>
          Reset
        </button>
      </div>
    );
  }
}

export default Course;