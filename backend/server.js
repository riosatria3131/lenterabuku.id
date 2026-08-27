require("dotenv").config();
const app = require("./src/app");
const { scheduleDueDateNotifier } = require("./src/jobs/dueDateNotifier");

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`✅ Perpustakaan Sekolah API berjalan di http://localhost:${PORT}`);
  scheduleDueDateNotifier();
});
