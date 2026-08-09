const express = require("express");
const fs = require("fs");

const app = express();

app.use(express.json());

const fileName = "users.json";

function readUsers() {
  const data = fs.readFileSync(fileName, "utf8");
  return JSON.parse(data);
}

function writeUsers(users) {
  fs.writeFileSync(fileName, JSON.stringify(users, null, 2));
}

// Add User
app.post("/user", (req, res) => {
  const users = readUsers();

  const { name, age, email } = req.body;

  const emailExists = users.find((user) => user.email === email);

  if (emailExists) {
    return res.status(400).json({
      message: "Email already exists",
    });
  }

  const newUser = {
    id: users.length + 1,
    name,
    age,
    email,
  };

  users.push(newUser);

  writeUsers(users);

  res.status(200).json({
    message: "User added successfully",
    user: newUser,
  });
});

app.patch("/user/:id", (req, res) => {
  const users = readUsers();

  const id = Number(req.params.id);

  const user = users.find((user) => user.id === id);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  const { name, age, email } = req.body;

  if (email) {
    const emailExists = users.find(
      (user) => user.email === email && user.id !== id,
    );

    if (emailExists) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    user.email = email;
  }

  if (name) {
    user.name = name;
  }

  if (age) {
    user.age = age;
  }

  writeUsers(users);

  res.status(200).json({
    message: "User updated successfully",
    user,
  });
});

app.delete("/user/:id", (req, res) => {
  const users = readUsers();

  const id = Number(req.params.id);

  const userIndex = users.findIndex((user) => user.id === id);

  if (userIndex === -1) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  users.splice(userIndex, 1);

  writeUsers(users);

  res.status(200).json({
    message: "User deleted successfully",
  });
});

app.get("/user/getByName", (req, res) => {
  const users = readUsers();

  const user = users.find((user) => user.name === req.query.name);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  res.status(200).json(user);
});

app.get("/user", (req, res) => {
  const users = readUsers();

  res.status(200).json(users);
});

app.get("/user/filter", (req, res) => {
  const users = readUsers();

  const minAge = Number(req.query.minAge);

  const result = users.filter((user) => user.age >= minAge);

  res.status(200).json(result);
});

app.get("/user/:id", (req, res) => {
  const users = readUsers();

  const id = Number(req.params.id);

  const user = users.find((user) => user.id === id);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  res.status(200).json(user);
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
