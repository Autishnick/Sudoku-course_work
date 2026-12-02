import app from "./app.js";

const PORT = Number(process.env.PORT) || 8000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Sudoku Node.js API listening on http://0.0.0.0:${PORT}`);
});
