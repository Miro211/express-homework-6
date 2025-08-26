const express = require("express");
const app = express()
const router = require("./routes/users");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");




app.use("/users", router);

app.listen(3000)