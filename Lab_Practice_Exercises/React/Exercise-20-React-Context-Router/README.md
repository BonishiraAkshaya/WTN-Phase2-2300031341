# Exercise 20 – Context API and React Router

## Objective

To implement page navigation, shared authentication state and protected routes using React Router and Context API.

## Technologies Used

- React JS
- Vite
- JavaScript
- CSS
- React Router DOM
- Context API

## Implementation

- Created Home, Students, Courses, About and Login pages.
- Implemented navigation using React Router.
- Created AuthContext to manage shared user state.
- Implemented login and logout functionality.
- Protected the Student Dashboard from unauthenticated access.
- Implemented automatic redirection to the Login page.

## Running the Application

```bash
npm ci
npm run dev
```

## Screenshots

- [Home Page](../screenshots/01_Home_Page.png)
- [Protected Route](../screenshots/02_Protected_Route_Redirection.png)
- [Student Dashboard](../screenshots/03_Login_Student_Dashboard.png)
- [Logout Redirection](../screenshots/04_Logout_Redirection.png)

## Observation

Context API allows components to access shared authentication state without passing props manually. React Router enables navigation between pages without reloading the application.

## Limitation

Authentication is demonstrated using local React state and is not connected to a backend authentication system.

## Conclusion

The application demonstrates React Router, Context API, shared state management and protected routes.