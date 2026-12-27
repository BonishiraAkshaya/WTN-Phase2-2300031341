# Exercise 21 – Routing Transitions and NodeJS

## Objective

To implement nested routing, dynamic routing and page navigation using React Router and understand the basic concepts of Node.js.

## Technologies Used

- React JS
- React Router DOM
- Node.js
- npm
- JavaScript
- Vite

## 1. React Routing

Implemented the following features:

- Navigation between Home, Students and About pages.
- Nested routing using Outlet.
- Dynamic routing using student ID and useParams.
- Programmatic navigation using useNavigate.
- Displaying individual student details.

## 2. Node.js HTTP Server

Created a basic HTTP server using the built-in http module.

| Endpoint | Description | Status Code |
|---|---|---|
| / | Welcome message | 200 |
| /students | Student information in JSON format | 200 |
| /test | Invalid route handling | 404 |

## 3. Node.js Fundamentals

- Node Modules: Used http and fs modules.
- npm: Initialized the project using npm init -y.
- Buffers: Converted string data into a buffer and back into a string.
- File System: Created and read a text file.
- Streams: Read file content using createReadStream.

## 4. Execution Steps

### React Application

```bash
cd student-routing-app
npm install
npm run dev
```

### Node.js Server

```bash
cd node-server
node server.js
```

### Node.js Fundamentals

```bash
node node-basics.js
```

## 5. Screenshots

The screenshots folder contains the React routing outputs, HTTP server response, JSON response, invalid route handling and Node.js fundamentals execution.

## Conclusion

Implemented nested and dynamic routing using React Router. Created a Node.js HTTP server to return student information in JSON format and performed basic Buffer, Stream and File System operations.