const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "https://chat-app-mern-iota-liart.vercel.app", // frontend URL
    methods: ["GET", "POST"]
  }
});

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

  // ✅ private message with delivered status
  socket.on("sendMessage", ({ text, to }) => {
    const msg = {
      id: Date.now(), // simple message ID
      user: socket.username,
      text,
      to,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      delivered: false,
      seen: false,
    };

    if (to && userSockets[to]) {
      // mark as delivered ✔
      msg.delivered = true;

      // send to recipient
      io.to(userSockets[to]).emit("receiveMessage", msg);

      // send sender’s own copy
      socket.emit("receiveMessage", msg);
    }
  });

  // ✅ seen status (✔✔ blue like WhatsApp)
  socket.on("messageSeen", ({ messageId, from }) => {
    if (from && userSockets[from]) {
      io.to(userSockets[from]).emit("messageSeenUpdate", {
        messageId,
        seen: true
      });
    }
  });

  // ✅ typing indicator
  socket.on("typing", ({ to }) => {
    if (to && userSockets[to]) {
      io.to(userSockets[to]).emit("typing", { from: socket.username });
    }
  });

  socket.on("stopTyping", ({ to }) => {
    if (to && userSockets[to]) {
      io.to(userSockets[to]).emit("stopTyping", { from: socket.username });
    }
  });

  socket.on("disconnect", () => {
    delete userSockets[socket.username];
    delete users[socket.id];
    io.emit("updateUsers", Object.values(users));
  });
});



server.listen(4000, () => {
  console.log("🚀 Server running on http://localhost:4000");
});
