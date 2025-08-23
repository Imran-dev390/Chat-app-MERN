import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import io from "socket.io-client";

const socket = io("http://localhost:4000"); // backend URL

const ChatPage = () => {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [typing, setTyping] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [isSet, setIsSet] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (username) {
      socket.emit("setUsername", username);
    }
  }, [username]);

  useEffect(() => {
    // when receiving new message
    socket.on("receiveMessage", (data) => {
      setChat((prev) => [...prev, data]);

      // if I am the recipient, mark it as seen immediately
      if (data.to === username) {
        socket.emit("messageSeen", { messageId: data.id, from: data.user });
      }
    });

    // update message when seen
    socket.on("messageSeenUpdate", ({ messageId }) => {
      setChat((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, seen: true } : m
        )
      );
    });

    // typing indicators
    socket.on("typing", ({ from }) => {
      setTyping(`${from} is typing...`);
    });
    socket.on("stopTyping", () => setTyping(""));

    socket.on("updateUsers", (users) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("messageSeenUpdate");
      socket.off("typing");
      socket.off("stopTyping");
      socket.off("updateUsers");
    };
  }, [username]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && selectedUser) {
      socket.emit("sendMessage", { text: message, to: selectedUser });
      setMessage("");
      socket.emit("stopTyping", { to: selectedUser }); // stop typing when send
    }
  };

  // notify typing
  const handleTyping = () => {
    if (selectedUser) {
      socket.emit("typing", { to: selectedUser });
      // auto stop after delay
      setTimeout(() => {
        socket.emit("stopTyping", { to: selectedUser });
      }, 1500);
    }
  };

  // Ask username first
  if (!isSet) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-green-400 to-green-600">
        <div className="bg-white p-6 rounded-2xl shadow-lg w-80 text-center">
          <h2 className="text-lg font-bold mb-4 text-gray-800">Enter your name</h2>
          <input
            type="text"
            className="w-full border px-3 py-2 rounded-lg mb-4 focus:ring-2 focus:ring-green-400 outline-none"
            placeholder="Your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button
            onClick={() => setIsSet(true)}
            disabled={!username.trim()}
            className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition"
          >
            Join Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex bg-gray-100">
      {/* Sidebar */}
      <div className="w-1/4 backdrop-blur-lg bg-white/70 border-r shadow-md flex flex-col">
        <div className="p-4 font-bold text-xl border-b text-green-600">Online Users</div>
        <div className="flex-1 overflow-y-auto">
          {onlineUsers.length > 0 ? (
            onlineUsers.map((user, i) => (
              <div
                key={i}
                onClick={() => setSelectedUser(user)}
                className={`flex items-center gap-3 p-3 cursor-pointer border-b transition ${
                  selectedUser === user ? "bg-green-200" : "hover:bg-green-50"
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center shadow">
                  {user.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-medium">{user}</div>
                  <div className="text-xs text-green-500">Online</div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 text-gray-500">No users online</div>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold text-lg shadow">
          Chat with {selectedUser || "Select a user"} – You: {username}
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
          {chat
            .filter((m) => m.user === username || m.to === username)
            .map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex mb-3 ${
                  msg.user === username ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`px-4 py-2 rounded-2xl max-w-xs text-sm shadow relative ${
                    msg.user === username
                      ? "bg-green-500 text-white rounded-br-none"
                      : "bg-white text-gray-800 rounded-bl-none"
                  }`}
                >
                  <div className="font-semibold text-xs mb-1">{msg.user}</div>
                  <div>{msg.text}</div>
                  <div className="flex items-center gap-1 text-xs mt-1 opacity-80 justify-end">
                    <span>{msg.timestamp}</span>
                    {msg.user === username && (
                      <>
                        {!msg.delivered && <span>✓</span>}
                        {msg.delivered && !msg.seen && <span>✓✓</span>}
                        {msg.seen && <span className="text-blue-400">✓✓</span>}
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

          {/* Typing animation */}
          {typing && (
            <div className="flex items-center gap-2 text-sm text-gray-600 italic mt-2">
              <span className="font-semibold">{typing}</span>
              <div className="flex space-x-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300"></span>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={sendMessage}
          className="p-3 bg-white flex items-center gap-2 border-t"
        >
          <input
            type="text"
            className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleTyping}
          />
          <button
            type="submit"
            className="bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 transition shadow"
          >
            ➤
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
