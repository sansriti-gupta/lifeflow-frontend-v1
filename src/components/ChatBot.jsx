import { useEffect, useRef, useState } from "react";

const INITIAL_MESSAGE = {
  id: 1,
  sender: "bot",
  text: `👋 Hello! Welcome to LifeFlow.

I can help you with:
• Blood Donation & 90-Day Eligibility
• Home Blood Collection
• Emergency Blood Request & Collection Pass
• Blood Camps & Slot Booking
• Nearby Hospitals & Blood Stock
• Registration, Login & Verification

How can I help you today?`,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
};

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);

  const messagesEndRef = useRef(null);

  const quickReplies = [
    "Eligibility Rules",
    "Home Collection",
    "Emergency Request",
    "Blood Camps",
    "Nearby Centres",
    "Blood Stock",
    "Register / Login",
    "Contact Support",
  ];

  const knowledgeBase = {
    eligibility:
      "🩸 Eligibility Criteria:\n• Age: 18 to 65 years\n• Minimum Weight: 50 kg\n• Cooldown Gap: At least 90 days since your last completed blood donation.\n• Hemoglobin: ≥ 12.5 g/dL (checked before donation).",

    homeCollection:
      "🏠 Home Blood Collection:\nVerified Donors can book a Home Blood Collection directly from 'Donate Blood' in the Donor Dashboard. Choose 'Home Collection', enter your complete address & pincode, and select a convenient time slot.",

    emergency:
      "🚑 Emergency Blood Request:\nBoth Verified Hospitals and Donors can raise an Emergency Blood Request. Choose 'Self Pickup' or 'Hospital Dispatch'. Once approved by Admin/Staff, a unique Collection Slip / Gate Pass (PASS-XXXXX) is generated for smooth handover.",

    donation:
      "💉 Blood Donation Process:\n1. Register & get verified as a Donor.\n2. Book a Center Visit or Home Collection up to 7 days in advance.\n3. Once Admin/Staff marks your donation 'Completed', blood stock updates automatically and your 90-day cooldown starts.",

    camp:
      "⛺ Blood Donation Camps:\nAdmin schedules upcoming Blood Camps with custom time slots. Donors can view live seat availability and book their preferred slot from the 'Blood Camps' tab.",

    nearby:
      "🏥 Nearby Centres & Guide:\nOpen 'Nearby Centres & Guide' in the Donor Dashboard to view all Admin-verified Partner Hospitals, pre/post donation tips, and a direct 'View on Map' Google Maps button.",

    stock:
      "📊 Live Blood Stock & Shelf Life:\nLifeFlow tracks real-time units across all 8 blood groups (A+, A-, B+, B-, AB+, AB-, O+, O-). Every collected blood bag is tracked with a 35-day shelf-life and full IN/OUT audit trail.",

    bloodGroups:
      "🧬 Supported Blood Groups:\nLifeFlow supports A+, A-, B+, B-, AB+, AB-, O+, and O-.\n• Universal Donor: O-\n• Universal Recipient: AB+",

    register:
      "📝 Registration & Verification:\n• Donors & Hospitals can self-register on LifeFlow.\n• Admin or Staff reviews and verifies new accounts before full access.\n• Staff accounts are created exclusively by the Admin.",

    login:
      "🔐 Login & Dashboard Access:\nLogin with your registered email and password. You will be automatically redirected to your role-specific dashboard (Donor, Hospital, Staff, or Admin).",

    hospital:
      "🏥 Hospital Portal:\nOnce verified by Admin/Staff, Hospitals can submit normal or critical blood requests, track real-time approval/rejection reasons, and download collection passes.",

    adminStaff:
      "🛡️ Admin & Staff Management:\nAdmin and Staff verify donors & hospitals, approve/complete donations, fulfill blood requests, manage blood camps, monitor 35-day expiry batches, and export CSV reports.",

    contact:
      "📞 Contact & Support:\nNeed urgent assistance? Reach out to the LifeFlow Blood Bank team via the Contact page or check the 'Notifications' tab in your dashboard for live updates.",
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, typing]);

  const getBotReply = (text) => {
    const input = text.toLowerCase().trim();

    if (
      input.includes("eligib") ||
      input.includes("90 day") ||
      input.includes("weight") ||
      input.includes("age") ||
      input.includes("who can donate")
    ) {
      return knowledgeBase.eligibility;
    }

    if (
      input.includes("home") ||
      input.includes("doorstep") ||
      input.includes("pickup from home")
    ) {
      return knowledgeBase.homeCollection;
    }

    if (
      input.includes("emergency") ||
      input.includes("urgent") ||
      input.includes("pass") ||
      input.includes("slip") ||
      input.includes("request blood") ||
      input.includes("dispatch")
    ) {
      return knowledgeBase.emergency;
    }

    if (
      input.includes("camp") ||
      input.includes("slot") ||
      input.includes("event")
    ) {
      return knowledgeBase.camp;
    }

    if (
      input.includes("nearby") ||
      input.includes("map") ||
      input.includes("location") ||
      input.includes("centre") ||
      input.includes("center") ||
      input.includes("guide")
    ) {
      return knowledgeBase.nearby;
    }

    if (
      input.includes("stock") ||
      input.includes("expiry") ||
      input.includes("35") ||
      input.includes("audit") ||
      input.includes("available unit")
    ) {
      return knowledgeBase.stock;
    }

    if (
      input.includes("blood group") ||
      input.includes("blood groups") ||
      input.includes("universal") ||
      input.includes("o-") ||
      input.includes("ab+")
    ) {
      return knowledgeBase.bloodGroups;
    }

    if (
      input.includes("donation") ||
      input.includes("donate")
    ) {
      return knowledgeBase.donation;
    }

    if (
      input.includes("register") ||
      input.includes("registration") ||
      input.includes("signup") ||
      input.includes("sign up") ||
      input.includes("verify")
    ) {
      return knowledgeBase.register;
    }

    if (
      input.includes("login") ||
      input.includes("signin") ||
      input.includes("sign in") ||
      input.includes("log in")
    ) {
      return knowledgeBase.login;
    }

    if (input.includes("hospital")) {
      return knowledgeBase.hospital;
    }

    if (
      input.includes("staff") ||
      input.includes("admin")
    ) {
      return knowledgeBase.adminStaff;
    }

    if (
      input.includes("contact") ||
      input.includes("support") ||
      input.includes("help")
    ) {
      return knowledgeBase.contact;
    }

    if (input === "blood") {
      return knowledgeBase.bloodGroups;
    }

    return "Sorry 😔 I couldn't find an exact match for that.\n\nTry asking about:\n• Eligibility Rules (90-day gap)\n• Home Collection\n• Emergency Request & Pass\n• Blood Camps\n• Nearby Centres & Map\n• Blood Stock & Registration";
  };

  const sendMessage = (customMessage) => {
    const text =
      typeof customMessage === "string" ? customMessage : message;

    if (!text.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setTyping(true);

    setTimeout(() => {
      const botMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text: getBotReply(text),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setTyping(false);
      setMessages((prev) => [...prev, botMessage]);
    }, 600);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        ...INITIAL_MESSAGE,
        id: Date.now(),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        className="lifeflow-chat-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="LifeFlow Assistant"
      >
        {isOpen ? "✕" : "💬"}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="lifeflow-chat-window">
          {/* Header */}
          <div className="lifeflow-chat-header">
            <div className="chat-header-info">
              <div className="chat-avatar">❤️</div>
              <div>
                <h5>LifeFlow Assistant</h5>
                <small>Online • Ready to Help</small>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                className="lifeflow-chat-close"
                onClick={handleResetChat}
                title="Reset Chat"
                style={{ fontSize: "0.9rem" }}
              >
                ↻
              </button>
              <button
                className="lifeflow-chat-close"
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="lifeflow-chat-body">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-message ${
                  msg.sender === "user" ? "user-message" : "bot-message"
                }`}
              >
                <div className="chat-bubble">
                  <div
                    className="chat-text"
                    style={{ whiteSpace: "pre-line" }}
                  >
                    {msg.text}
                  </div>
                  <div className="chat-time">{msg.time}</div>
                </div>
              </div>
            ))}

            {typing && (
              <div className="chat-message bot-message">
                <div className="chat-bubble typing-bubble">
                  <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef}></div>
          </div>

          {/* Quick Replies */}
          <div className="chat-quick-replies">
            <p>Quick Questions</p>
            <div className="quick-container">
              {quickReplies.map((item) => (
                <button
                  key={item}
                  className="quick-btn"
                  onClick={() => sendMessage(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="lifeflow-chat-input">
            <input
              type="text"
              placeholder="Ask your question..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyPress}
            />
            <button onClick={() => sendMessage()}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}