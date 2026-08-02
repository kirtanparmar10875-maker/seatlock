require("dotenv").config();
const http = require("http");
const jwt = require("jsonwebtoken");
const {Server}= require("socket.io")

const app = require("./src/app");
const {initSocket} = require("./src/socket");

const server = http.createServer(app);

const io = new Server(server,{
    cors : {origin : "*"}
});

io.use((socket , next) =>{
    const token = socket.handshake.auth?.token;

    if(!token){
        return next(new Error("Authentication required"));
    }
    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        socket.userId = decoded.id;
        next();
    }catch(error){
    return next(new Error("Invalid or expired token"));

    }
});

io.on("connection", (socket) => {
  console.log(`User ${socket.userId} connected via socket`);

  socket.on("joinEvent", (eventId) => {
    socket.join(`event:${eventId}`);
  });

  socket.on("disconnect", () => {
    console.log(`User ${socket.userId} disconnected`);
  });
});

initSocket(io);

server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});