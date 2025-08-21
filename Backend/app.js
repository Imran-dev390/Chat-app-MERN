const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "https://chat-app-mern-iota-liart.vercel.app/", // frontend URL
    methods: ["GET", "POST"]
  }
});

// store online users
// const users = {};

// io.on("connection", (socket) => {
//   console.log("User connected:", socket.id);

//   // give each user a temporary name
//   users[socket.id] = `User-${socket.id.substring(0, 4)}`;
  
//   // notify all clients
//   io.emit("updateUsers", Object.values(users));

  // handle messages
//  socket.on("sendMessage", (text) => {
//   const message = { user: users[socket.id], text };
//   console.log("Message:", message);
//   io.emit("receiveMessage", message);
// });

// socket.on("setUsername", (name) => {
//   socket.username = name;
//   users[socket.id] = name;            // ✅ update users map
//   io.emit("updateUsers", Object.values(users)); // ✅ send updated list
// });


// socket.on("sendMessage", (text) => {
//   const msg = {
//     user: socket.username,
//     text,
//     timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
//     delivered: true,
//     seen: false,
//   };
//   io.emit("receiveMessage", msg);
// });

// map usernames to socket IDs
const users = {}; // { socket.id: username }
const userSockets = {}; // { username: socket.id }

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // set username
  socket.on("setUsername", (name) => {
    socket.username = name;
    users[socket.id] = name;
    userSockets[name] = socket.id;  // store username -> socket.id
    io.emit("updateUsers", Object.values(users));
  });

  // ✅ private message
  socket.on("sendMessage", ({ text, to }) => {
    const msg = {
      user: socket.username,
      text,
      to,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    if (to && userSockets[to]) {
      // send only to selected recipient
      io.to(userSockets[to]).emit("receiveMessage", msg);
      socket.emit("receiveMessage", msg); // also show sender’s own copy
    }
  });

  socket.on("disconnect", () => {
    delete userSockets[socket.username];
    delete users[socket.id];
    io.emit("updateUsers", Object.values(users));
  });
});


server.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});
