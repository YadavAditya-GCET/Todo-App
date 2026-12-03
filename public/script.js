console.log("Script Loaded");
const addBtn = document.getElementById("addBtn");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const statsDiv = document.getElementById("stats");
const allBtn = document.getElementById("allBtn");
const completedBtn = document.getElementById("completedBtn");
const pendingBtn = document.getElementById("pendingBtn");
const searchInput = document.getElementById("searchInput");
const themeBtn = document.getElementById("themeBtn");
let currentFilter = "all";

todoInput.addEventListener("keydown", (e) =>{
    if(e.key === "Enter"){
        addBtn.click();
    }
});

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
})
allBtn.addEventListener("click", () => {
    currentFilter = "all";
    getTodos();
});

completedBtn.addEventListener("click", () => {
    currentFilter = "completed";
    getTodos();
});

pendingBtn.addEventListener("click", () => {
    currentFilter = "pending";
    getTodos();
});

searchInput.addEventListener("input", () =>{
    getTodos();
});


async function getTodos() {
    const response = await fetch("/todos");
    const todos = await response.json();
    console.log(todos);

    let filteredTodos = todos;
    if (currentFilter === "completed") {
        filteredTodos = todos.filter(todo => todo.completed);
    } else if (currentFilter === "pending") {
        filteredTodos = todos.filter(todo => !todo.completed);
    }

    const searchText = searchInput.value.toLowerCase();
    filteredTodos = filteredTodos.filter(todo =>
        todo.title.toLowerCase().includes(searchText)
    );

    const totalTodos = todos.length;
    const completedTodos = todos.filter(todo => todo.completed).length;
    const incompletedTodos = totalTodos - completedTodos;
    statsDiv.innerHTML = `Total: ${totalTodos} | Completed: ${completedTodos} | Pending: ${incompletedTodos}`;

    todoList.innerHTML = "";

    filteredTodos.forEach(todo => {
        let li = document.createElement("li");
        li.innerText = todo.title;

        if(todo.completed){
            li.classList.add("completed");
        }
        let deleteBtn = document.createElement("button");
        deleteBtn.innerHTML = "Delete";

        deleteBtn.addEventListener("click", async () => {
            await fetch(`/todos/${todo._id}`, {
                method: "DELETE" // Backend ko DELETE request bheji
            });
            getTodos();
        });

        let completeBtn = document.createElement("button");
        completeBtn.innerHTML = todo.completed ? "Mark Incomplete" : "Mark complete";
        completeBtn.addEventListener("click", async () => {
            await fetch(`/todos/${todo._id}`, {
                method: "PUT", // Backend ko PUT request bheji
                headers: {
                    "content-type": "application/json"
                },
                body: JSON.stringify({
                    completed: !todo.completed // Toggle the completed status
                })
            });
            getTodos();
        });

        let editBtn = document.createElement("button");
        editBtn.innerHTML = "Edit";
        editBtn.addEventListener("click", async () => {
            const newtitle = prompt("Enter new title", todo.title);
            if (newtitle) {
                await fetch(`/todos/${todo._id}`, {
                    method: "PUT",
                    headers: {
                        "content-type": "application/json"
                    },
                    body: JSON.stringify({
                        title: newtitle
                    })
                });
            }
            getTodos();
        });

        li.appendChild(editBtn);
        li.appendChild(deleteBtn);
        li.appendChild(completeBtn);
        todoList.appendChild(li);
    });
}

addBtn.addEventListener("click", async () => {
    const title = todoInput.value.trim();

    if (title === "") {
        todoInput.style.backgroundColor = "red";
        todoInput.style.color = "white";
        alert("Please enter a valid todo title");
        return;
    }
    todoInput.style.backgroundColor = "";
    todoInput.style.color = "";

    const response = await fetch("/todos", {
        method: "POST",        //  Backend ko POST request bheji:
        headers: {
            "content-type": "application/json"
        },
        body: JSON.stringify({
            title: title   // JSON Body 
        })
    });

    const data = await response.json();   // Response receive kiya:
    console.log(data);
    todoInput.value = "";

    getTodos();
});
getTodos();