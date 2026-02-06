// ChatbotPage.jsx
import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";

// ✅ Import chatbot service
import { askChatbot } from "../../services/chatbot";

const ChatbotPage = () => {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I'm the Charity Connect AI assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const chatContainerRef = useRef(null);

  // ✅ UPDATED HANDLE SEND (BACKEND CONNECTED)
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;

    // Show user message
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setInput("");

    // Typing indicator
    setMessages((prev) => [...prev, { sender: "bot", text: "Typing..." }]);

    try {
      const res = await askChatbot(userMessage, "donor");

      setMessages((prev) => [
        ...prev.slice(0, -1),
        { sender: "bot", text: res.data.message },
      ]);
    } catch (err) {
      console.error("Chatbot error:", err);

      setMessages((prev) => [
        ...prev.slice(0, -1),
        {
          sender: "bot",
          text: "Something went wrong. Please try again.",
        },
      ]);
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <Box
      sx={{
        minHeight: "50vh",
        display: "flex",
        flexDirection: "column",
        mt: "100px",
        px: 2,
      }}
    >
      <Box sx={{ display: "flex", flex: 1 }}>
        {/* SIDEBAR */}
        <Box
          sx={{
            width: "280px",
            bgcolor: "#f2f4f7",
            p: 2,
            borderRadius: "12px",
            boxShadow: "0 3px 12px rgba(0,0,0,0.12)",
            border: "1px solid #d3d7dd",
            height: "440px",
            mr: 2,
            mt: 3,
          }}
        >
          <Typography
            variant="subtitle1"
            gutterBottom
            sx={{ fontWeight: 600, color: "#333" }}
          >
            Frequently Asked
          </Typography>

          <List sx={{ mb: 2 }}>
            {[
              "Donation process",
              "Story Submission Process",
              "Payment process",
            ].map((item, index) => (
              <ListItem
                button
                key={index}
                sx={{
                  borderRadius: "8px",
                  mb: 1,
                  "&:hover": { bgcolor: "#e6eef7" },
                }}
                onClick={() => setInput(item)}
              >
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>

          <Divider sx={{ my: 2 }} />

          <Typography
            variant="subtitle1"
            gutterBottom
            sx={{ fontWeight: 600, color: "#333" }}
          >
            Recent Conversation
          </Typography>

          <List>
            {["Donation request help", "How to donate"].map((item, index) => (
              <ListItem
                button
                key={index}
                sx={{
                  borderRadius: "8px",
                  mb: 1,
                  "&:hover": { bgcolor: "#e6eef7" },
                }}
                onClick={() => setInput(item)}
              >
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
        </Box>

        {/* CHAT PANEL */}
        <Box sx={{ flex: 1, p: 1.8, display: "flex", flexDirection: "column" }}>
          {/* Header */}
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <img
              src="/assets/chatbot.png"
              alt="Chatbot Logo"
              style={{ width: "40px", height: "40px", marginRight: "10px" }}
            />
            <Typography variant="h6">
              CharityConnect AI Assistant
            </Typography>
          </Box>

          {/* Messages */}
          <Paper
            ref={chatContainerRef}
            sx={{
              flex: 1,
              p: 2,
              mb: 2,
              overflowY: "auto",
              maxHeight: "50vh",
            }}
          >
            {messages.map((msg, index) => (
              <Box
                key={index}
                sx={{
                  mb: 2,
                  display: "flex",
                  justifyContent:
                    msg.sender === "user" ? "flex-end" : "flex-start",
                }}
              >
                <Paper
                  sx={{
                    p: 1.5,
                    bgcolor: msg.sender === "user" ? "#4caf50" : "#e0e0e0",
                    color: msg.sender === "user" ? "#fff" : "#000",
                    maxWidth: "70%",
                  }}
                >
                  {msg.text}
                </Paper>
              </Box>
            ))}
          </Paper>

          {/* Input */}
          <Box sx={{ display: "flex" }}>
            <TextField
              fullWidth
              placeholder="Type your message here ..."
              variant="outlined"
              size="small"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <Button
              onClick={handleSend}
              sx={{
                ml: 1,
                bgcolor: "#6a1b9a",
                "&:hover": { bgcolor: "#4a146e" },
              }}
              variant="contained"
              endIcon={<SendIcon />}
            >
              SEND
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ChatbotPage;
