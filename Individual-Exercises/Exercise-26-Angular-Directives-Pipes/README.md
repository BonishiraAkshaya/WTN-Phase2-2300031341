# Exercise 26 – Angular Directives and Pipes

## Objective

To understand Angular directives, control flow statements and built-in pipes by developing a Student List application with department filtering.

## Technologies Used

- Angular
- TypeScript
- HTML and CSS
- FormsModule
- CommonModule
- Node.js and npm

## Control Flow Implemented

| Control Flow | Purpose |
|---|---|
| @if | Display Pass or Fail based on marks |
| @for | Display multiple student records |
| @switch | Display selected department information |

## Traditional Structural Directives

| Traditional Directive | Modern Equivalent | Purpose |
|---|---|---|
| *ngIf | @if | Conditional rendering |
| *ngFor | @for | Display a collection of records |
| *ngSwitchCase | @case within @switch | Display matching content |

Modern Angular control flow is used in this application. Traditional directives are covered for conceptual understanding.

## Attribute Directives

- ngClass: Applies CSS classes based on student results.
- ngStyle: Changes marks colour based on Pass or Fail.

## Built-in Pipes

| Pipe | Purpose |
|---|---|
| UpperCasePipe | Converts student names to uppercase |
| LowerCasePipe | Converts emails to lowercase |
| DatePipe | Formats joining dates |
| CurrencyPipe | Displays course fees in INR |
| DecimalPipe | Displays marks with two decimal places |

## Features Implemented

- Display multiple student records.
- Filter students by department.
- Display total student count.
- Display department information.
- Calculate Pass or Fail.
- Apply conditional colours and styles.
- Format student information using pipes.

## Execution Steps

```bash
cd student-directives-app
npm install
ng serve --port 4202 -o
```

Application URL: http://localhost:4202

## Screenshots

The screenshots folder contains application setup, student records and department filtering outputs.

## Conclusion

Implemented Angular control flow, attribute directives and built-in pipes. Developed a Student List application with dynamic department filtering and conditional styling.