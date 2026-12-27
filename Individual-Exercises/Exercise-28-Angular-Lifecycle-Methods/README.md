# Exercise 28 – Angular Lifecycle Methods

## Objective

To understand Angular component lifecycle methods and observe their execution during component initialization, input changes and destruction.

## Technologies Used

- Angular
- TypeScript
- HTML and CSS
- Node.js and npm
- Browser Developer Tools

## Lifecycle Methods Implemented

| Lifecycle Method | Purpose |
|---|---|
| ngOnChanges | Detects input property changes |
| ngOnInit | Initializes student records |
| ngDoCheck | Checks component changes |
| ngAfterContentInit | Executes after content initialization |
| ngAfterContentChecked | Executes after content checking |
| ngAfterViewInit | Executes after view initialization |
| ngAfterViewChecked | Executes after view checking |
| ngOnDestroy | Performs component cleanup |

## Features Implemented

- Load sample student records using ngOnInit.
- Detect student name changes using ngOnChanges.
- Demonstrate content projection using ng-content.
- Display lifecycle execution messages in the browser console.
- Create and destroy the student component dynamically.
- Clear student records using ngOnDestroy.

## Testing

- Verified lifecycle execution during initialization.
- Tested input property changes.
- Tested component destruction and cleanup.
- Tested component recreation.
- Observed lifecycle messages in the browser console.

## Execution Steps

```bash
cd student-lifecycle-app
npm install
ng serve --port 4204 -o
```

Application URL: http://localhost:4204

## Screenshots

The screenshots folder contains application setup, lifecycle initialization, input changes, component destruction and recreation outputs.

## Conclusion

Implemented all eight Angular lifecycle methods and observed their execution using browser console logs. Understood component initialization, change detection and destruction using sample student records.