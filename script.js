//Fetch API
const dataContainer = document.getElementById('dataContainer');
async function fetchData(url, type) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    displayData(data, type);
  } catch (error) {
    dataContainer.innerHTML = `<p class="error">Ошибка загрузки ${type}: ${error.message}</p>`;
    console.error('Fetch error:', error);
  }
}

function displayData(data, type) {
  if (type === 'users') {
    const html = data.map(user => `
      <div class="user">
        <h3>${user.name}</h3>
        <p>Email: ${user.email}</p>
        <p>Город: ${user.address.city}</p>
      </div>
    `).join('');
    dataContainer.innerHTML = `<h2>Пользователи</h2>${html}`;
  } else if (type === 'posts') {
    const html = data.slice(0, 5).map(post => `
      <div class="post">
        <h4>${post.title}</h4>
        <p>${post.body}</p>
      </div>
    `).join('');
    dataContainer.innerHTML = `<h2>Посты (первые 5)</h2>${html}`;
  }
}

document.getElementById('loadUsers').addEventListener('click', () =>
  fetchData('https://jsonplaceholder.typicode.com/users', 'users')
);

document.getElementById('loadPosts').addEventListener('click', () =>
  fetchData('https://jsonplaceholder.typicode.com/posts', 'posts')
);


//WebSocket
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChat');
let socket;
function initWebSocket() {
  try {
    socket = new WebSocket('wss://echo.websocket.org');

    socket.onopen = () => {
      appendMessage('Соединение с WebSocket установлено');
    };

    socket.onmessage = (event) => {
      appendMessage(`Ответ от сервера: ${event.data}`, 'received');
    };

    socket.onerror = (error) => {
      appendMessage('Ошибка WebSocket: соединение не установлено', 'error');
      console.error('WebSocket error:', error);
    };

    socket.onclose = () => {
      appendMessage('🔌 WebSocket соединение закрыто', 'error');
    };
  } catch (error) {
    appendMessage('Не удалось создать WebSocket', 'error');
  }
}

function appendMessage(text, type = 'sent') {
  const msg = document.createElement('div');
  msg.className = `chat-message ${type}`;
  msg.textContent = text;
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

sendChatBtn.addEventListener('click', () => {
  const message = chatInput.value.trim();
  if (message && socket && socket.readyState === WebSocket.OPEN) {
    socket.send(message);
    appendMessage(`Вы: ${message}`, 'sent');
    chatInput.value = '';
  } else if (!socket || socket.readyState !== WebSocket.OPEN) {
    appendMessage('Нет подключения к WebSocket', 'error');
  }
});
initWebSocket();


//Server-Sent Events
const sseUpdates = document.getElementById('sseUpdates');
if (typeof EventSource !== 'undefined') {
  const eventSource = new EventSource('http://localhost:3000/events');

  eventSource.onmessage = (event) => {
    const post = JSON.parse(event.data);
    const div = document.createElement('div');
    div.className = 'sse-update';
    div.innerHTML = `<h4>${post.title}</h4><p>${post.body}</p>`;
    sseUpdates.prepend(div);
  };

  eventSource.onerror = (err) => {
    sseUpdates.innerHTML = '<p class="error">Ошибка подключения SSE</p>';
    console.error('SSE error:', err);
    eventSource.close();
  };
} else {
  sseUpdates.innerHTML = '<p>Браузер не поддерживает SSE</p>';
}