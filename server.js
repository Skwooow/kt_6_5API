const express = require('express');
const app = express();
const PORT = 3000;
app.use(express.static('.'));
app.get('/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });

  const interval = setInterval(() => {
    const post = {
      id: Date.now(),
      title: `Новый пост ${new Date().toLocaleTimeString()}`,
      body: 'Обновление'
    };
    res.write(`data: ${JSON.stringify(post)}\n\n`);
  }, 5000);

  req.on('close', () => {
    clearInterval(interval);
    console.log('SSE соединение закрыто');
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущенhttp://localhost:${PORT}`);
});