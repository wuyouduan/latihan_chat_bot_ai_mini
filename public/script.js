const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Store conversation history
const conversation = [];
let isSending = false;

// Add message to chat box
function addMessageToChat(role, text) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message message-${role}`;
  messageDiv.textContent = text;
  chatBox.appendChild(messageDiv);
  chatBox.scrollTop = chatBox.scrollHeight; // Auto-scroll to bottom
}

// Add thinking placeholder
function addThinkingMessage() {
  const thinkingDiv = document.createElement('div');
  thinkingDiv.className = 'message message-thinking';
  thinkingDiv.id = 'thinking-message';
  thinkingDiv.textContent = 'Thinking...';
  chatBox.appendChild(thinkingDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Remove thinking message
function removeThinkingMessage() {
  const thinkingMessage = document.getElementById('thinking-message');
  if (thinkingMessage) {
    thinkingMessage.remove();
  }
}

// Send message to backend
async function sendMessage(userMessage) {
  try {
    // Add user message to conversation history
    conversation.push({ role: 'user', text: userMessage });
    
    // Display user message in chat
    addMessageToChat('user', userMessage);
    
    // Show thinking message
    addThinkingMessage();
    
    // Prepare request
    const response = await fetch('/api/chat', { 
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation })
    });
    
    // Remove thinking message
    removeThinkingMessage();
    
    // Handle response status
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to get response from server.');
    }
    
    // Parse response
    const data = await response.json();
    
    // Validate result
    if (!data.result) {
      throw new Error('Sorry, no response received.');
    }
    
    // Add AI response to conversation history
    conversation.push({ role: 'model', text: data.result });
    
    // Display AI response in chat
    addMessageToChat('model', data.result);
    
  } catch (error) {
    // Clean up thinking message
    removeThinkingMessage();
    
    // Display error message
    const errorMsg = error.message || 'Failed to get response from server.';
    addMessageToChat('error', errorMsg);
    
    console.error('Chat error:', error);
  } finally {
    // Re-enable form
    isSending = false;
    chatForm.querySelector('button').disabled = false;
  }
}

// Handle form submission
chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const userMessage = userInput.value.trim();
  
  // Validate input
  if (!userMessage || isSending) {
    return;
  }
  
  // Disable form while sending
  isSending = true;
  chatForm.querySelector('button').disabled = true;
  
  // Clear input field
  userInput.value = '';
  userInput.focus();
  
  // Send message
  await sendMessage(userMessage);
});
