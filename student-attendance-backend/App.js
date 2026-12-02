const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(express.json());
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("DB connection error:", err.message));

const registerRoute = require("./routes/Register");
const loginRoute = require("./routes/Login");
const getDetailsRoute = require("./routes/GetDetails");

app.get("/", (req, res) => {
  res.json({
    message: "Home Page Retrieved"
  });
});


app.use("/api/register", registerRoute);
app.use("/api/login", loginRoute);
app.use("/api/details", getDetailsRoute);

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
  console.log(`Server is running at ${PORT} port`);
});
