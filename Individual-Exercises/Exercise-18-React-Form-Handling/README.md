# Exercise 18 – React Form Handling

## Objective

To understand and implement controlled and uncontrolled forms in React along with form validation and event handling.

## Technologies Used

- React JS
- JavaScript
- JSX
- CSS
- Vite

## Implementation

### Controlled Form

Developed a student registration form containing student name, roll number, email, department and gender.

React useState is used to manage form input values. Form validation is implemented to check user inputs before submission.

### Uncontrolled Form

Implemented an uncontrolled form using the useRef hook to access input values directly from the DOM.

### Concepts Covered

- Controlled components
- Uncontrolled components
- useState hook
- useRef hook
- Form validation
- Event handling
- Form submission

## Steps to Run

```bash
npm install
npm run dev
```

Open http://localhost:5173 in the browser, or use the URL displayed in the terminal.

## Observation

Both controlled and uncontrolled forms were implemented. The uncontrolled form successfully displayed the submitted student name. Controlled forms manage input values using React state, whereas uncontrolled forms access input values directly from the DOM.

## Conclusion

This exercise helped in understanding different approaches to form handling and input validation in React.