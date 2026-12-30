import { Component } from 'react';

class Course extends Component {
  render() {
    const courseName = "Java Full Stack";
    const credits = 4;

    return (
      <div className="card">
        <h2>Course Details</h2>

        <p>Course: {courseName}</p>
        <p>Credits: {credits}</p>
        <p>Training: Wipro TalentNext Phase 2</p>
      </div>
    );
  }
}

export default Course;