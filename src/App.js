import { useState, useEffect } from "react"; 
import "./App.css";

function App() {
  const [todos, setTodos] = useState(() => {
    const storedTodos = localStorage.getItem("todos");
    return storedTodos ? JSON.parse(storedTodos) : [];
  });

  const [todo, setTodo] = useState("");

  const [currentTime, setCurrentTime] = useState(new Date());

  const [deadline, setDeadline] = useState("");

  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState(null);

  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTodos((prevTodos) => 
        prevTodos.map((task) => {
          if (task.deadline && !task.completed && !task.remainderSet) {
            const now = new Date().getTime();
            const deadlineTime = new Date(task.deadline).getTime();

            const timeDiff = deadlineTime - now;
      
         if (timeDiff > 0 && timeDiff <= 60000) {
            alert(`Task "${task.title}" is due in less than a minute!`);
            return { ...task, remainderSet: true };
          }
        }
          return task;
      })
    );
    }, 30000);

    return () => clearInterval(interval);
  }, [todos]);

  const addTask = () => {
    if (todo.trim() === "") return;

    if (editId) {
      const newTodos = todos.map((task) => {
        if (task.id === editId) {
          return { ...task, title: todo, deadline: deadline, description: description };
        }
        return task;
      });
      setTodos(newTodos);
      setEditId(null);
    } else {

    setTodos([...todos,
       { id: Date.now(), title: todo, description: description, completed: false, deadline: deadline, completedAt: null, remainderSet: false }]);
    }
    setTodo("");
    setDeadline("");
    setDescription("");
  };

  const deleteTask = (id) => {
    const newTodos = todos.filter((task) => task.id !== id);
    setTodos(newTodos);

  };

  const toggleComplete = (id) => {
    const newTodos = [...todos];
    const index = newTodos.findIndex((task) => task.id === id);

    if (!newTodos[index].completed) {
      newTodos[index].completed = true;
      newTodos[index].completedAt = new Date().toISOString();
    } else {
      newTodos[index].completed = false;
      newTodos[index].completedAt = null;
    }

    setTodos(newTodos);
  };

  const isOverdue = (task) => {
    if (!task.deadline) return false;
    
    return (
      new Date(task.deadline).getTime() < currentTime.getTime() && !task.completed
    );
  };

  const activeTasks = todos.filter((task) => !task.completed && task.title.toLowerCase().includes(search.toLowerCase()))
  .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  const completedTasks = todos.filter((task) => task.completed && task.title.toLowerCase().includes(search.toLowerCase()))
  .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

  const startEditing = (task) => {
    setEditId(task.id);
    setTodo(task.title);
    setDeadline(task.deadline);
    setDescription(task.description);
  };

  return (
    <>
    <div className="bg"></div>

    <div className="overlay" style={{ textAlign: "center", minHeight: "100vh", padding: "20px" }}>
      <div className="container">
      <h1 style={{
        fontFamily: "fantasy",
        fontSize: "4vw",
        fontWeight: "bold",
        color: "darkblue",
        textShadow: "2px 2px 4px #e4e426"
      }}>To-Do App</h1>

      <div className="input-group">
  <input
    className="add"
    type="text"
    placeholder="Add a new task"
    value={todo}
    onChange={(e) => setTodo(e.target.value)}
  />

  <input
    className="deadline"
    type="datetime-local"
    value={deadline}
    onChange={(e) => setDeadline(e.target.value)}
  />

  <textarea
    className="description"
    placeholder="Task description (optional)"
    value={description}
    onChange={(e) => setDescription(e.target.value)}
  />

  <button className="add-btn" onClick={addTask}>
    Add
  </button>
</div>
  
  <input
    className="search"
    type="text"
    placeholder="🔍 Search tasks..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />  

    <div className="task-sections">

      <div className="task-column">
      <h2> Active Tasks</h2>

      <ul style={{ listStyle: "none" }}>
        {activeTasks.map((task) => (
          <li key={task.id} style={{ marginBottom: "10px" }}>

            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleComplete(task.id)}
            />

            <div>
        <strong>{task.title}</strong>

        {task.description && (
          <p style={{ margin: "5px 0", color: "gray" }}>{task.description}</p>
        )}
      </div>

      <button onClick={() => startEditing(task)}>Edit</button>
      <button onClick={() => deleteTask(task.id)}>Delete</button>
          

        <span 
        style={{ color: "green",
          textDecoration: task.completed ? "line-through" : "none",
          cursor: "pointer",
          marginRight: "10px"
         }}>

          {task.title}
          
        </span>

        <span style={{ color: "blue", fontSize: "0.9em" }}>
          {task.deadline && `📅${new Date(task.deadline).toLocaleString("en-IN",{
            dateStyle: "medium",
            timeStyle: "short"
          })}`}
        </span>

        {task.completedAt && (
          <span style={{ color: "blue", fontSize: "0.8em" }}>
            ✅ Completed on {new Date(task.completedAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short"
            })}
          </span>
        )}

        {isOverdue(task) && (
          <span style={{ color: "red", fontWeight: "bold" }}>
            ⚠️ Overdue
          </span>
        )}

        </li>
        ))}
      </ul>

      </div>
      <div className="task-column">
      <h2> Completed Tasks</h2>

      <ul style={{ listStyle: "none" }}>
        {completedTasks.map((task) => (
          <li key={task.id} >
          <span style={{ color: "green",
          textDecoration: task.completed ? "line-through" : "none",
          cursor: "pointer",
          marginRight: "10px"
         }}>

          {task.title}
          
        </span>
        
        <span>
          {new Date(task.completedAt).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
          })}
        </span>

        <button onClick={() => deleteTask(task.id)}>Delete</button>

          </li>
        ))}
      </ul> 
      </div>
      </div>

      <p className="complete"> Completed tasks: {todos.filter((task) => task.completed).length} </p>
      {todos.length === 0 && <p className="complete">No tasks yet 😴</p>}
      </div>
    </div>
    </>
  );
}

export default App;