# Турнирная сетка (Tournament Bracket)

Веб-приложение для построения и управления турнирными сетками в формате single elimination.

## Стек технологий

- **Frontend:** React 18, Vite
- **Styling:** Tailwind CSS 3
- **Animations:** Framer Motion
- **Drag & Drop:** @dnd-kit
- **Build tool:** Vite

## Установка и запуск

```bash
# Установить зависимости
npm install

# Запустить dev-сервер (порт 5174)
npm run dev

# Собрать для production
npm run build

# Просмотреть production build
npm run preview
```

## Функционал

- ✅ Создание турнира с названием и описанием
- ✅ Добавление участников с автоматическим посевом (seeding)
- ✅ Генерация single-elimination сетки
- ✅ Управление результатами матчей
- ✅ Поддержка байев (bye) для нечётного числа участников
- ✅ Таблица с итоговыми результатами (W/L)
- ✅ Сохранение состояния в localStorage
- ✅ Drag & drop для переупорядочения участников
- ✅ SVG-линии с анимацией, соединяющие матчи

## Структура проекта

```
src/
├── main.jsx                    # React entry point
├── App.jsx                     # Main app component
├── index.css                   # Tailwind styles
├── components/
│   ├── CreateTournament.jsx
│   ├── ParticipantsPanel.jsx
│   ├── Bracket.jsx
│   ├── Round.jsx
│   ├── Match.jsx
│   ├── ReportScoreModal.jsx
│   ├── TournamentNav.jsx
│   ├── BracketLines.jsx
│   └── TableView.jsx
├── hooks/
│   ├── useBracketColumnLayout.js
│   └── useBracketLines.js
└── utils/
    └── bracket.js              # Core bracket logic
```

## Алгоритм посева

Использует классическое посевание для single-elimination турниров:
- 1 vs 8, 4 vs 5, 2 vs 7, 3 vs 6
- Автоматическая генерация байев при нечётном числе участников

## Лицензия

Учебный проект
