# Exercise 16 – React Props and State

## Objective

To understand props, state management and dynamic rendering in React functional and class components.

## Technologies Used

- React
- Vite
- JavaScript
- JSX
- CSS

## Implementation

- Passed student information from parent to child components using props.
- Reused the Student component to display multiple student records.
- Used the useState hook to manage student marks.
- Implemented state management using setState in the Course class component.
- Implemented increase, decrease and reset operations for marks.
- Implemented course enrollment and reset functionality.
- Used conditional rendering to display Pass or Fail based on marks.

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
| Increase Marks | Marks increase by 5 |
| Decrease Marks | Marks decrease by 5 |
| Reset Marks | Marks return to 75 |
| Marks below 40 | Result displays Fail |
| Enroll Student | Enrollment count increases by 1 |
| Reset Enrollment | Enrollment count returns to 0 |

## Output

![React Props and State](screenshots/01_React_Props_State.png)

## Observation

Props allow components to receive data from their parent components. State allows components to manage changing values and update the user interface dynamically.

## Result

React props and state management were implemented using functional and class components. The application rendered successfully in the browser.