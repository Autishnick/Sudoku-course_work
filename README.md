# 🎮 Sudoku Web Application

Веб-застосунок гри Судоку з поліглотною архітектурою: високопродуктивне ядро на **C++**, бекенд API на **Node.js (Express)** та інтерактивний UI на **React**.

**🚀 Live Demo:** https://course-work-sudoku.vercel.app/

---

## ✨ Функціонал

- Генератор пазлів з гарантовано єдиним рішенням (C++)
- Три рівні складності: Easy, Medium, Hard
- Режим «Створи свій пазл» з миттєвою валідацією правил
- Підсвічування некоректних цифр у реальному часі
- Збереження / завантаження / видалення ігор за назвою
- Перевірка доступності назви при збереженні
- Навігація по полю стрілками клавіатури
- Автоматичне визначення перемоги
- Генерація HTML та PDF звітів по завершених іграх

---

## 🏗️ Технологічний стек

| Шар | Технології |
|-----|-----------|
| **C++ Core** | C++17, CMake (CLI-бінарник `sudoku_cli`) |
| **Backend** | Node.js 22, Express, SQLite (`node:sqlite`), PDFKit |
| **Frontend** | React 19, Vite 7, Axios, React Context API |
| **Deploy** | Backend → Docker → Render.com · Frontend → Vercel |

---

## 🚀 Локальний запуск

### Передумови
- Node.js 22+
- CMake 3.15+
- Visual Studio Build Tools 2022 (Windows) / GCC або Clang (Linux/macOS)

### 1. Компіляція C++ ядра

```bash
cmake -S cpp_core -B cpp_core/build
cmake --build cpp_core/build --config Release
cp cpp_core/build/Release/sudoku_cli.exe backend/cpp_module/   # Windows
# або
cp cpp_core/build/sudoku_cli backend/cpp_module/               # Linux/macOS
```

### 2. Запуск бекенду

```bash
cd backend
npm install
npm run dev
```

API доступне на http://localhost:8000

### 3. Запуск фронтенду

```bash
cd frontend
npm install
npm run dev
```

Гра доступна на http://localhost:5173

---

## 📡 API Ендпоінти

| Метод | Шлях | Опис |
|-------|------|------|
| `GET` | `/api/status` | Перевірка C++ модуля |
| `POST` | `/api/generate` | Генерація пазлу |
| `POST` | `/api/solve` | Вирішення пазлу |
| `POST` | `/api/save` | Збереження гри |
| `GET` | `/api/load_by_name/{name}` | Завантаження гри |
| `GET` | `/api/saves` | Список збережень |
| `DELETE` | `/api/delete/{name}` | Видалення збереження |
| `POST` | `/api/finish` | Позначити як завершену |
| `GET` | `/api/report/html` | HTML звіт |
| `GET` | `/api/report/pdf` | PDF звіт |
| `POST` | `/api/start_custom_game` | Запуск кастомного пазлу |

---

## 🗂️ Структура проєкту

```
course/
├── cpp_core/              # C++ ядро (генератор + розв'язувач + CLI)
│   ├── include/           # Заголовкові файли
│   ├── src/               # Реалізація
│   ├── cli/               # CLI точка входу (sudoku_cli)
│   └── CMakeLists.txt
├── backend/               # Node.js / Express сервер
│   ├── src/
│   │   ├── routes/        # REST роути
│   │   ├── core/          # Обгортка над C++ CLI
│   │   └── services/      # БД, PDF, HTML генератори
│   ├── cpp_module/        # Скомпільований sudoku_cli бінарник
│   └── package.json
├── frontend/              # React застосунок
│   └── src/
│       ├── api/           # API клієнт (axios)
│       └── components/    # Board, Cell, Controls, Context
└── Dockerfile             # Docker для Render.com
```
