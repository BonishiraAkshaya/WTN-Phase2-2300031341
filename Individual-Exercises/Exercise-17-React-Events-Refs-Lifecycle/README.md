# Exercise 17 – React Events, Refs and Lifecycle

## Objective

To understand event handling, refs and lifecycle methods in React using a student registration application.

## Technologies Used

- React
- Vite
- JavaScript
- JSX
- CSS

## Implementation

- Implemented student registration using controlled form inputs.
- Used onClick, onChange and onSubmit events.
- Used useRef to focus the student name input.
- Used useState to manage form data and registered students.
- Used useEffect to demonstrate component mounting, cleanup and document title updates.
- Implemented componentDidMount, componentDidUpdate and componentWillUnmount in a class component.
- Implemented conditional rendering to show and hide the lifecycle component.

## Steps to Run

```bash
cd student-react-app
npm ci
npm run dev
```

Open the localhost URL displayed in the terminal.

## Test Scenarios

| Action | Expected Result |
|---|---|
| Register Student | Student details are displayed |
| Focus Name | Cursor moves to the name input |
| Increase Count | Counter increases by one |
| Hide Component | Component is unmounted |
| Show Component | Component is mounted |
| Update Counter | Lifecycle update message appears |

## Screenshots

### Student Registration

![Student Registration](screenshots/01_React_Events_Student_Registration.png)

### Lifecycle Console

![Lifecycle Console](screenshots/02_React_Lifecycle_Console.png)

## Observation

React events handle user interactions. Refs provide direct access to input elements. Lifecycle methods and useEffect help manage component initialization, updates and cleanup.

Student records are maintained in local React state for demonstration purposes.

## Result

React events, refs and lifecycle methods were implemented. Component mounting and cleanup were verified using the browser console.