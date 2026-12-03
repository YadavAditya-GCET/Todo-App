require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Todo = require ("./models/Todo");

const app = express();
app.use(cors());
app.use(express.json());  // Malware: This line is used to parse incoming JSON requests and make the data available in req.body.
app.use(express.static("public"));

console.log(process.env.MONGO_URI);

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log(err);
});

app.post('/todos',async (req,res) => {
  try {
    const {title} = req.body;

    const todo = new Todo({
      title
    });
    await todo.save();
    res.status(201).json(todo);
  } catch(err) {
    res.status(500).json({
      message: err.message
    });
  }
});

app.get("/todos", async (req,res) => {
  try {
    const todos = await Todo.find();
    res.status(201).json(todos);
  } catch(err) {
    res.status(500).json({
      message : err.message
    });
  }
});


app.put("/todos/:id", async (req,res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new : true}
    );
    res.status(201).json(todo);

  } catch(err) {
    res.status(500).json({
      message: err.message
    });
  }
});

app.delete("/todos/:id", async (req,res) =>{
  try{
    const todo = await Todo.findByIdAndDelete(req.params.id);
    res.status(201).json({
      message : "Todo deleted successfully",
      todo
    });
  } catch(err) {
    res.status(500).json({
      message : err.message
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000")
})