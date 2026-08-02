const { io } = require("socket.io-client");

const socket = io("http://localhost:5000", {
  auth: { token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6IkFUVEVOREVFIiwiaWF0IjoxNzg1NTYzMDcwLCJleHAiOjE3ODYxNjc4NzB9.yGgsiU_KW6N01AkvtMQ0rWJdVNjPEYS9GqfTRYnyIq8" }
});

socket.on("connect", () => {
  console.log("Connected!");
  socket.emit("joinEvent", 1); // join event with id=1
});

socket.on("seatBooked", (data) => {
  console.log("Seat update received:", data);
});

socket.on("connect_error", (err) => {
  console.log("Connection failed:", err.message);
});