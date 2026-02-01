import express from "express";
import tokenRoutes from "./routes/token";
import mongoose from "mongoose";

const app = express();
app.use(express.json());

app.use("/tokens", tokenRoutes);

mongoose.connect("mongodb://localhost:27017/opd");

app.listen(3000, () => {
  console.log("OPD Token Engine running on port 3000");
});

export default app;
