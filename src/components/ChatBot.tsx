import { useState } from "react";
import { MessageCircle, X, Send, Mic, MicOff } from "lucide-react";

interface Message {
  id: string;
  content: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hello! I'm your AI assistant for groundwater monitoring. How can I help you today?",
      sender: "bot",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");

  const sendMessage = (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");

    // Simulate bot response
    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: getBotResponse(content),
        sender: "bot",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    }, 1000);
  };

  const getBotResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes("hmpi") || input.includes("calculator")) {
      return "The HMPI Calculator helps you compute Heavy Metal Pollution Index values. You can upload CSV files, PDFs, or photos for instant analysis. Would you like me to guide you through the process?";
    } else if (input.includes("alert") || input.includes("notification")) {
      return "You can set up custom alerts for specific contaminants, regions, or severity levels. Visit the Alerts page to configure your preferences. Would you like me to explain the alert system?";
    } else if (input.includes("report") || input.includes("contamination")) {
      return "Our Reports section provides automated HMPI analysis, contamination source tracing, and WHO guideline comparisons. All reports can be exported as PDFs with QR codes.";
    } else if (input.includes("data") || input.includes("blockchain")) {
      return "Our blockchain-secured dataset ensures data integrity and transparency. You can access interactive tables, export data in multiple formats, and verify data authenticity.";
    } else {
      return "I can help you with HMPI calculations, setting up alerts, understanding reports, accessing data, or navigating the platform. What would you like to know more about?";
    }
  };

  const toggleVoice = () => {
    setIsListening(!isListening);
    // Voice recognition would be implemented here
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-r from-primary to-accent text-background shadow-lg transition-all duration-300 hover:scale-110 ${
          isOpen ? 'hidden' : 'block'
        } pulse-neon`}
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[500px] bg-card border border-border/30 rounded-xl shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/30 bg-gradient-to-r from-primary/10 to-accent/10 rounded-t-xl">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <MessageCircle className="h-4 w-4 text-background" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Srota AI Assistant</h3>
                <p className="text-xs text-muted-foreground">Online • Multilingual</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto h-[340px] scrollbar-futuristic">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    message.sender === 'user'
                      ? 'bg-gradient-to-r from-primary to-accent text-background'
                      : 'bg-muted text-foreground border border-border/30'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border/30">
            <div className="flex items-center space-x-2">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputValue)}
                  placeholder="Ask about HMPI, alerts, reports..."
                  className="w-full px-3 py-2 bg-input border border-border/30 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                />
              </div>
              
              <button
                onClick={toggleVoice}
                className={`p-2 rounded-lg border border-border/30 transition-all duration-300 ${
                  isListening 
                    ? 'bg-destructive text-destructive-foreground' 
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              
              <button
                onClick={() => sendMessage(inputValue)}
                disabled={!inputValue.trim()}
                className="p-2 bg-gradient-to-r from-primary to-accent text-background rounded-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};