const express = require("express");
const router = express.Router();
const fs = require("fs").promises;
const bcrypt = require("bcrypt");
const path = require("path");

const usersFile = path.join(__dirname, '..', 'db', 'users.json')
router.get("/register", (req, res) => {
  res.render("register"); 
});
router.get("/login", (req, res) => {
  res.render("login"); 
});

router.get("/", async (req, res) => {
  try {
    let users = JSON.parse(await fs.readFile(usersFile, "utf-8"));


    if (req.query.name) {
      users = users.filter(u =>
        u.name.toLowerCase().includes(req.query.name.toLowerCase())
      );
    }


    if (req.query.sort === "asc") {
      users.sort((a, b) => a.age - b.age);
    } else if (req.query.sort === "desc") {
      users.sort((a, b) => b.age - a.age);
    }

    res.render("index", { users });
  } catch (err) {
    res.status(500).send("Ошибка чтения users.json");
  }
});
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, age } = req.body;
    let users = JSON.parse(await fs.readFile(usersFile, "utf-8"));

    
    if (users.some(u => u.email === email)) {
      return res.status(400).send("Email уже зарегистрирован");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: Date.now(),
      name,
      email,
      password: hashedPassword,
      age
    };

    users.push(newUser);
    await fs.writeFile(usersFile, JSON.stringify(users, null, 2));

    res.redirect("/users/login");
  } catch (err) {
    res.status(500).send("Ошибка при регистрации");
  }
});
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    let users = JSON.parse(await fs.readFile(usersFile, "utf-8"));

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).send("Incorrect email or password");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).send("Incorrect email or password");
    }

    res.send(`Welcome, ${user.name}!`);
  } catch (err) {
    res.status(500).send("Something went wrong");
  }
});


router.post("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    let users = JSON.parse(await fs.readFile(usersFile, "utf-8"));
    const index = users.findIndex(u => u.id == id);

    if (index === -1) {
      return res.status(404).send("User is not defined");
    }

    users[index] = { ...users[index], ...req.body };
    await fs.writeFile(usersFile, JSON.stringify(users, null, 2));

    res.send("User is updated");
  } catch (err) {
    res.status(500).send(err);
  }
});

router.post("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;
    let users = JSON.parse(await fs.readFile(usersFile, "utf-8"));
    users = users.filter(u => u.id != id);

    await fs.writeFile(usersFile, JSON.stringify(users, null, 2));

    res.send("User is deleted");
  } catch (err) {
    res.status(500).send(err);
  }
});

module.exports = router;
