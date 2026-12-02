# Базовий образ
FROM node:22-slim

# Встановлення C++ компілятора, інструментів збірки та шрифтів для PDF
RUN apt-get update && apt-get install -y \
    build-essential \
    cmake \
    fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

# Встановлення Node.js-залежностей
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

# Копіювання коду додатку
COPY backend /app/backend
COPY cpp_core /app/cpp_core

# Компіляція C++ ядра
RUN mkdir -p /app/cpp_core/build
WORKDIR /app/cpp_core/build
RUN cmake .. && cmake --build .

# Копіювання скомпільованого C++ CLI у backend
RUN mkdir -p /app/backend/cpp_module
RUN cp /app/cpp_core/build/sudoku_cli /app/backend/cpp_module/sudoku_cli

# Запуск Node.js сервера
WORKDIR /app/backend
CMD ["node", "--no-warnings", "src/index.js"]
