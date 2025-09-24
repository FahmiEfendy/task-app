import "./App.css";
import { useCallback, useEffect, useState } from "react";

function App() {
  const baseUrl = "http://localhost:5000";

  const [tasks, setTasks] = useState([]);
  const [isLoadingFetchTasks, setIsLoadingFetchTasks] = useState(false);
  const [inputFields, setInputFields] = useState({
    title: "",
    description: "",
  });
  const [editId, setEditId] = useState(null);
  const [taskDetail, setTaskDetail] = useState({});

  const fetchTasks = async () => {
    setIsLoadingFetchTasks(true);
    try {
      const res = await fetch(`${baseUrl}/tasks`);
      const data = await res.json();

      setTasks(data.data);

      console.log(data, "<<< TASKS");
    } catch (err) {
      console.error(err, "<<< ERROR FETCHING TASKS");
    }
    setIsLoadingFetchTasks(false);
  };

  const fetchTaskDetail = useCallback(async () => {
    if (editId) return;

    try {
      const res = await fetch(`${baseUrl}/tasks/${editId}`);
      const data = await res.json();

      setTaskDetail(data.data);
    } catch (err) {
      console.error(err, "<<< ERROR FETCHING TASK DETAIL");
    }
  }, [editId]);

  const addTaskHandler = async () => {
    console.log(inputFields, "<<< INPUT FIELDS");

    const payload = {
      title: inputFields.title,
      description: inputFields.description,
    };

    try {
      const res = await fetch(`${baseUrl}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        fetchTasks();
        setInputFields({});
      }
    } catch (err) {
      console.error(err, "<<< ERROR ADDING TASK");
    }
  };

  const deleteTaskHandler = async (id) => {
    if (!id) return;

    try {
      const res = await fetch(`${baseUrl}/tasks/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchTasks();
      }
    } catch (err) {
      console.error(err, "<<< ERROR DELETING TASK");
    }
  };

  const updateTaskHandler = async (id) => {
    if (!id) return;

    try {
      const res = await fetch(`${baseUrl}/tasks/${editId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: inputFields.title,
          description: inputFields.description,
        }),
      });

      if (res.ok) {
        fetchTasks();
        setInputFields({});
        setEditId(null);
      }
    } catch (err) {
      console.error(err, "<<< ERROR UPDATING TASK");
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (!editId) return;

    fetchTaskDetail();
  }, [editId, fetchTaskDetail]);

  useEffect(() => {
    if (taskDetail) {
      setInputFields((prevState) => {
        if (
          prevState.name !== taskDetail.name &&
          prevState.description !== taskDetail.description
        ) {
          return {
            title: taskDetail.title,
            description: taskDetail.description,
          };
        } else {
          return prevState;
        }
      });
    }
  }, [taskDetail]);

  return (
    <div className="App">
      {isLoadingFetchTasks ? (
        <p>Loading tasks...</p>
      ) : (
        <table style={{ border: "1px solid black", margin: "1rem auto" }}>
          <thead>
            <tr>
              <td>Title</td>
              <td>Description</td>
              <td>Word Count</td>
              <td>Action</td>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id}>
                <td>{t.title}</td>
                <td>{t.description}</td>
                <td>{t.word_count}</td>
                <td>
                  <button onClick={() => setEditId(t.id)}>Edit</button>
                  <button onClick={() => deleteTaskHandler(t.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ display: "flex", gap: 4, justifyContent: "center" }}>
        <input
          type="text"
          name="title"
          placeholder="Title"
          value={inputFields.title || ""}
          onChange={(e) =>
            setInputFields((prevState) => ({
              ...prevState,
              title: e.target.value,
            }))
          }
        />
        <input
          type="text"
          name="description"
          placeholder="Description"
          value={inputFields.description || ""}
          onChange={(e) =>
            setInputFields((prevState) => ({
              ...prevState,
              description: e.target.value,
            }))
          }
        />
        <button onClick={editId ? updateTaskHandler : addTaskHandler}>{`${
          editId ? "Edit" : "Add"
        } Task`}</button>
      </div>
    </div>
  );
}

export default App;
