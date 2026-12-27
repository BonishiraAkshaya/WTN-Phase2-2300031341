const http = require("http");

const students = [
    { id: 101, name: "Akshaya", department: "CSE" },
    { id: 102, name: "Priya", department: "ECE" },
    { id: 103, name: "Rahul", department: "IT" }
];

const server = http.createServer((req, res) => {

    if (req.url === "/students") {
        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify(students, null, 2));

    } else if (req.url === "/") {
        res.writeHead(200, {
            "Content-Type": "text/plain"
        });

        res.end("Welcome to Student Management Node.js Server");

    } else {
        res.writeHead(404, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            message: "Route not found"
        }));
    }
});

server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});