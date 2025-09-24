const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "tasks-db",
});

db.connect((err) => {
  if (err) {
    console.error(err, "<<< ERROR CONNECT DATABASE");
    return;
  }
  console.log("Successfully connected to db");
});

app.get("/tasks", (req, res) => {
  db.query("SELECT * FROM tasks", (err, results) => {
    if (err) {
      console.error(err, "<<< ERROR GET TASKS");
    }

    if (results) {
      return res.send({ message: "Successfully get tasks!", data: results });
    }
  });
});

app.get("/tasks/:id", (req, res) => {
  const { id } = req.params;

  if (!id) return res.status(422).send({ message: "ID is required!" });

  db.query("SELECT * FROM tasks WHERE id = ?", id, (err, results) => {
    if (err) {
      console.error(err, "<<< ERROR GET TASKS BY ID");
      return res.status(500).send({ message: "Internal server error!" });
    }

    if (results) {
      return res.send({ message: "Successfully get task!", data: results[0] });
    }
  });
});

app.post("/tasks", (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    return res
      .status(422)
      .send({ message: "Title and description are required!" });
  }

  const payload = {
    title,
    description,
    word_count: description.split(" ").length,
    created_at: new Date(),
  };

  db.query("INSERT INTO tasks SET ?", payload, (err, result) => {
    if (err) {
      console.error(err, "<<< ERROR INSERT DATA");
      return res.status(500).send({ message: "Internal server error!" });
    }

    if (result) {
      return res.send({
        message: "Successfully insert data!",
        data: { id: result.insertId, ...payload },
      });
    }
  });
});

app.delete("/tasks/:id", (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(442).send({ message: "ID is required!" });
  }

  db.query("DELETE FROM tasks WHERE id = ?", id, (err, result) => {
    if (err) {
      console.error(err, "<<< ERROR DELETE DATA");
      return res.status(500).send({ message: "Internal server error!" });
    }

    if (result) {
      return res.send({ message: "Successfully delete data" });
    }
  });
});

app.patch("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  if (!id) {
    return res.status(422).send({ message: "ID is required!" });
  }

  db.query(
    "UPDATE tasks SET title = ?, description = ?, word_count = ? WHERE id = ?",
    [title, description, description.split(" ").length, id],
    (err, result) => {
      if (err) {
        console.error(err, "<< ERROR UPDATE DATA");
        return res.status(500).send({ message: "Internal server error!" });
      }

      if (result) {
        return res.send({ message: "Successfully update data!" });
      }
    }
  );
});

app.listen(port, () => {
  console.log(`Server running at port ${port}`);
});
