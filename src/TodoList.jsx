import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

function TodoList({ user, nickname, groupId }) {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");
  const [tab, setTab] = useState("all"); // "all" | "assignment" | "normal"

  // 自分のtodoだけをリアルタイムで取得
  useEffect(() => {
    const q = query(
      collection(db, "groups", groupId, "todos"),
      where("ownerId", "==", user.uid),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setTodos(list);
    });

    return () => unsubscribe();
  }, [groupId, user.uid]);

  // todoを追加
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    await addDoc(collection(db, "groups", groupId, "todos"), {
      ownerId: user.uid,
      ownerName: nickname,
      subject: subject.trim() || null,
      text: text.trim(),
      note: note.trim() || null,
      dueDate: dueDate || null,
      done: false,
      createdAt: serverTimestamp(),
    });

    setText("");
    setSubject("");
    setDueDate("");
    setNote("");
  };

  // 完了状態を切り替え
  const toggleDone = async (todo) => {
    await updateDoc(doc(db, "groups", groupId, "todos", todo.id), {
      done: !todo.done,
    });
  };

  // todoを削除
  const handleDelete = async (todoId) => {
    await deleteDoc(doc(db, "groups", groupId, "todos", todoId));
  };

  // タブに応じて絞り込み
  const filteredTodos = todos.filter((todo) => {
    if (tab === "assignment") return !!todo.subject;
    if (tab === "normal") return !todo.subject;
    return true; // "all"
  });

  const tabStyle = (active) => ({
    padding: "6px 14px",
    border: "none",
    borderBottom: active ? "2px solid #333" : "2px solid transparent",
    background: "none",
    fontWeight: active ? "bold" : "normal",
    cursor: "pointer",
  });

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto" }}>
      <h3>自分のTodo</h3>

      {/* タブ */}
      <div style={{ display: "flex", borderBottom: "1px solid #ddd", marginBottom: "12px" }}>
        <button style={tabStyle(tab === "all")} onClick={() => setTab("all")}>
          すべて
        </button>
        <button style={tabStyle(tab === "assignment")} onClick={() => setTab("assignment")}>
          課題
        </button>
        <button style={tabStyle(tab === "normal")} onClick={() => setTab("normal")}>
          普通のtodo
        </button>
      </div>

      <form onSubmit={handleAdd} style={{ marginBottom: "16px" }}>
        <input
          type="text"
          placeholder="科目(空欄でも可・例: ミクロ経済学)"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          style={{ display: "block", width: "100%", marginBottom: "6px", padding: "6px" }}
        />
        <input
          type="text"
          placeholder="内容(例: レポート提出)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ display: "block", width: "100%", marginBottom: "6px", padding: "6px" }}
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          style={{ display: "block", width: "100%", marginBottom: "6px", padding: "6px" }}
        />
        <textarea
          placeholder="備考(任意・例: 参考文献を3つ以上入れること)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          style={{ display: "block", width: "100%", marginBottom: "6px", padding: "6px", resize: "vertical" }}
        />
        <button type="submit" style={{ width: "100%", padding: "6px" }}>
          追加
        </button>
      </form>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {filteredTodos.map((todo) => (
          <li
            key={todo.id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px",
              borderBottom: "1px solid #eee",
            }}
          >
            <label style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => toggleDone(todo)}
              />
              <span style={{ textDecoration: todo.done ? "line-through" : "none" }}>
                {todo.subject && (
                  <span style={{ color: "#3366cc", fontSize: "12px", marginRight: "6px" }}>
                    [{todo.subject}]
                  </span>
                )}
                {todo.text}
                {todo.dueDate && (
                  <span style={{ color: "gray", fontSize: "12px", marginLeft: "6px" }}>
                    (期限: {todo.dueDate})
                  </span>
                )}
                {todo.note && (
                  <div style={{ color: "#888", fontSize: "12px", marginTop: "2px" }}>
                    📝 {todo.note}
                  </div>
                )}
              </span>
            </label>
            <button
              onClick={() => handleDelete(todo.id)}
              style={{ background: "none", border: "none", color: "red", cursor: "pointer" }}
            >
              削除
            </button>
          </li>
        ))}
        {filteredTodos.length === 0 && (
          <p style={{ color: "gray", textAlign: "center", padding: "12px" }}>
            まだtodoがありません
          </p>
        )}
      </ul>
    </div>
  );
}

export default TodoList;
