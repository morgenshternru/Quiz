const demoQuiz = {
  title: 'Быстрая викторина',
  rounds: [{
    name: 'Разминка',
    categories: [
      { name: 'Природа', questions: [
        { price: 100, text: 'Сколько цветов у радуги?', answer: 'Семь.' },
        { price: 200, text: 'Какое животное самое большое на Земле?', answer: 'Синий кит.' },
        { price: 300, text: 'Как называется самая высокая гора в мире?', answer: 'Эверест.' },
        { price: 400, text: 'Какое дерево сбрасывает иголки на зиму?', answer: 'Лиственница.' }
      ] },
      { name: 'Наука', questions: [
        { price: 100, text: 'Какая планета ближе всех к Солнцу?', answer: 'Меркурий.' },
        { price: 200, text: 'Сколько ног у паука?', answer: 'Восемь.' },
        { price: 300, text: 'Как называется замёрзшая вода?', answer: 'Лёд.' },
        { price: 400, text: 'Какой газ нужен человеку для дыхания?', answer: 'Кислород.' }
      ] },
      { name: 'Кино', questions: [
        { price: 100, text: 'Как зовут волшебника из книг о Гарри Поттере с длинной белой бородой?', answer: 'Альбус Дамблдор.' },
        { price: 200, text: 'В каком мультфильме живёт лев Симба?', answer: '«Король Лев».' },
        { price: 300, text: 'Как называется ковбой из мультфильма «История игрушек»?', answer: 'Вуди.' },
        { price: 400, text: 'Кто живёт в ананасе на дне океана?', answer: 'Губка Боб.' }
      ] },
      { name: 'География', questions: [
        { price: 100, text: 'Как называется столица Франции?', answer: 'Париж.' },
        { price: 200, text: 'На каком материке находится Египет?', answer: 'В Африке.' },
        { price: 300, text: 'Какой океан самый большой?', answer: 'Тихий океан.' },
        { price: 400, text: 'Как называется столица Японии?', answer: 'Токио.' }
      ] }
    ]
  }]
};

const board = document.getElementById('board');
const modal = document.getElementById('question-modal');
const usedQuestions = new Set();
let currentQuestion = null;
let score = 0;

function renderQuiz(quiz) {
  board.replaceChildren();
  usedQuestions.clear();
  score = 0;
  document.getElementById('score').textContent = score;
  document.getElementById('game-title').textContent = quiz.title || 'Викторина';
  document.getElementById('game-subtitle').textContent = 'Выберите категорию и откройте вопрос.';
  document.getElementById('game-eyebrow').textContent = quiz.isDemo ? 'ПОПРОБУЙТЕ СЕБЯ' : 'ВАША ВИКТОРИНА';

  const allCategories = [];
  quiz.rounds.forEach((round) => round.categories.forEach((category) => {
    allCategories.push({ ...category, roundName: round.name });
  }));
  const visibleCategories = allCategories.slice(0, 6);
  if (!visibleCategories.length) {
    document.getElementById('game-subtitle').textContent = 'В этом файле не нашлось вопросов.';
    return;
  }
  const maxQuestions = Math.max(...visibleCategories.map((category) => category.questions.length));
  board.style.gridTemplateColumns = `repeat(${visibleCategories.length}, minmax(100px, 1fr))`;

  visibleCategories.forEach((category, column) => {
    const heading = document.createElement('div');
    heading.className = 'category-heading';
    heading.textContent = category.name;
    heading.title = category.roundName || '';
    board.appendChild(heading);
  });

  for (let row = 0; row < maxQuestions; row += 1) {
    visibleCategories.forEach((category, column) => {
      const question = category.questions[row];
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'question-cell';
      if (question) {
        const id = `${column}-${row}`;
        cell.textContent = question.price ? `${question.price} оч.` : `${(row + 1) * 100} оч.`;
        cell.setAttribute('aria-label', `${category.name}, вопрос ${cell.textContent}`);
        cell.addEventListener('click', () => openQuestion(question, category, id, cell));
      } else {
        cell.disabled = true;
        cell.textContent = '—';
      }
      board.appendChild(cell);
    });
  }
}

function openQuestion(question, category, id, cell) {
  if (usedQuestions.has(id)) return;
  currentQuestion = { question, id, cell };
  document.getElementById('modal-category').textContent = category.roundName ? `${category.roundName} · ${category.name}` : category.name;
  document.getElementById('modal-points').textContent = question.price ? `${question.price} очков` : '';
  document.getElementById('modal-question').textContent = question.text || 'Текст вопроса не найден.';
  document.getElementById('modal-answer').textContent = question.answer || 'Ответ в файле не указан.';
  document.getElementById('answer-box').hidden = true;
  document.getElementById('show-answer').hidden = false;
  document.getElementById('award-points').hidden = true;
  modal.hidden = false;
  document.getElementById('modal-close').focus();
}

function closeQuestion() {
  modal.hidden = true;
  currentQuestion = null;
}

document.getElementById('demo-button').addEventListener('click', () => {
  renderQuiz({ ...demoQuiz, isDemo: true });
  document.getElementById('game-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.getElementById('show-answer').addEventListener('click', () => {
  document.getElementById('answer-box').hidden = false;
  document.getElementById('show-answer').hidden = true;
  document.getElementById('award-points').hidden = false;
});

document.getElementById('award-points').addEventListener('click', () => {
  if (!currentQuestion) return;
  score += Number(currentQuestion.question.price) || 100;
  document.getElementById('score').textContent = score;
  finishQuestion();
});

document.getElementById('skip-question').addEventListener('click', finishQuestion);
document.getElementById('modal-close').addEventListener('click', finishQuestion);
modal.addEventListener('click', (event) => { if (event.target === modal) finishQuestion(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.hidden) finishQuestion(); });

function finishQuestion() {
  if (currentQuestion) {
    usedQuestions.add(currentQuestion.id);
    currentQuestion.cell.disabled = true;
  }
  closeQuestion();
}

function localName(element) {
  return (element.localName || element.nodeName).toLowerCase().replace(/^.*:/, '');
}
function childrenNamed(element, name) {
  return Array.from(element.children).filter((child) => localName(child) === name);
}
function firstChildNamed(element, name) {
  return childrenNamed(element, name)[0] || null;
}
function nodeText(element) {
  return element ? element.textContent.replace(/\s+/g, ' ').trim() : '';
}
function textInside(element, name) {
  const found = Array.from(element.getElementsByTagName('*')).find((node) => localName(node) === name);
  return nodeText(found);
}
function questionText(questionNode) {
  const scenario = Array.from(questionNode.getElementsByTagName('*')).find((node) => localName(node) === 'scenario');
  if (!scenario) return textInside(questionNode, 'text') || nodeText(questionNode);
  const parts = Array.from(scenario.getElementsByTagName('*'))
    .filter((node) => localName(node) === 'text')
    .map(nodeText).filter(Boolean);
  return parts.join('\n') || nodeText(scenario);
}
function parseQuiz(xmlText) {
  const xml = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (xml.querySelector('parsererror')) throw new Error('Файл не удалось прочитать как XML.');
  const root = xml.documentElement;
  const roundNodes = Array.from(root.getElementsByTagName('*')).filter((node) => localName(node) === 'round');
  const rounds = roundNodes.map((roundNode, roundIndex) => {
    const themeNodes = childrenNamed(roundNode, 'theme');
    const categories = themeNodes.map((themeNode, themeIndex) => {
      const questions = childrenNamed(themeNode, 'question').map((questionNode, questionIndex) => {
        const priceNode = firstChildNamed(questionNode, 'price');
        const price = questionNode.getAttribute('price') || nodeText(priceNode) || String((questionIndex + 1) * 100);
        const answerNode = Array.from(questionNode.getElementsByTagName('*')).find((node) => ['answer', 'right'].includes(localName(node)));
        const answerText = answerNode ? (nodeText(answerNode) || textInside(answerNode, 'text')) : '';
        return { price: Number(String(price).replace(/[^\d]/g, '')) || (questionIndex + 1) * 100, text: questionText(questionNode), answer: answerText };
      }).filter((question) => question.text);
      const themeName = textInside(themeNode, 'name') || themeNode.getAttribute('name') || `Категория ${themeIndex + 1}`;
      return { name: themeName, questions };
    }).filter((category) => category.questions.length);
    const roundName = textInside(roundNode, 'name') || roundNode.getAttribute('name') || `Раунд ${roundIndex + 1}`;
    return { name: roundName, categories };
  }).filter((round) => round.categories.length);
  if (!rounds.length) throw new Error('Не нашёл категории и вопросы. Проверьте, что это SIQ-файл в формате XML.');
  const title = textInside(root, 'title') || textInside(root, 'name') || 'Загруженная викторина';
  return { title, rounds };
}

document.getElementById('quiz-file').addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const hint = document.getElementById('file-hint');
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const quiz = parseQuiz(String(reader.result));
      renderQuiz(quiz);
      hint.textContent = `Загружено: ${file.name}`;
      document.getElementById('game-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      hint.textContent = error.message || 'Не удалось прочитать файл.';
    }
  };
  reader.onerror = () => { hint.textContent = 'Не удалось открыть выбранный файл.'; };
  reader.readAsText(file);
  event.target.value = '';
});

renderQuiz({ ...demoQuiz, isDemo: true });
