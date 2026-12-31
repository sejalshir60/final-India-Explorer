const chat = document.getElementById('chat');
const messages = document.getElementById('messages');
const input = document.getElementById('chat-input');
const history = [];
let busy = false;

function add(text, who) {
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.textContent = text;
  messages.append(div);
  messages.scrollTop = messages.scrollHeight;
  return div;
}
function openChat() {
  chat.hidden = false;
  if (!messages.children.length) add('Namaste! Where in India would you like to go?', 'bot');
  input.focus();
}
async function askGuide(text) {
  openChat();
  if (busy) return;
  busy = true;
  add(text, 'user');
  const wait = add('Thinking…', 'bot');
  try {
    const res = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, history })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    wait.textContent = data.reply;
    history.push({ role: 'user', content: text }, { role: 'assistant', content: data.reply });
  } catch (err) {
    wait.textContent = err.message || 'Could not reach the guide. Check that the server is running.';
  }
  busy = false;
}
document.getElementById('chat-toggle').onclick = () => chat.hidden ? openChat() : chat.hidden = true;
document.getElementById('chat-close').onclick = () => chat.hidden = true;
document.getElementById('chat-form').onsubmit = e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || busy) return;
  input.value = '';
  askGuide(text);
};
