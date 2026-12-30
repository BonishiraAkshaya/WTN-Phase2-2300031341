# Exercise 27 – Angular Nested Components and Component Communication

## Objective

To understand nested components, reusable components and parent-child communication in Angular using @Input, @Output and EventEmitter.

## Technologies Used

- Angular
- TypeScript
- HTML
- CSS
- Node.js and npm

## Components Implemented

### Parent Component

- Maintains student records.
- Passes student details to child components.
- Receives student selection events.
- Displays the selected student name.

### Student Card Component

- Acts as a reusable child component.
- Receives student details using @Input.
- Displays student ID, name, department and marks.
- Sends the selected student name using @Output and EventEmitter.

## Concepts Covered

| Concept | Implementation |
|---|---|
| Nested Components | Student Card inside Parent Component |
| @Input | Parent-to-child data communication |
| @Output | Child-to-parent communication |
| EventEmitter | Emits student selection events |
| Component Reusability | Displays multiple student cards |
| Event Binding | Handles student selection |

## Features Implemented

- Display multiple student cards.
- Pass student information from parent to child.
- Select individual students.
- Display the selected student dynamically.
- Reuse the same component for multiple records.

## Execution Steps

```bash
cd student-communication-app
npm install
ng serve --port 4203 -o
```

Application URL: http://localhost:4203

## Screenshots

The screenshots folder contains application setup, student cards and parent-child communication outputs.

## Conclusion

Implemented nested and reusable Angular components. Demonstrated parent-to-child and child-to-parent communication using @Input, @Output and EventEmitter with sample student records.