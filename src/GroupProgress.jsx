import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "./firebase";

function GroupProgress({ groupId, currentUserId }) {
  const [todos, setTodos] = useState([]);
  const [expandedUserId, setExpandedUserId] = useState(null);

  // グループ内の全todoをリアルタイムで取得
  useEffect(() => {
    const q = query(
      collection(db, "groups", groupId, "todos"),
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
  }, [groupId]);

  // メンバーごとにグルーピング
  const memberMap = {};
  todos.forEach((todo) => {
    if (!memberMap[todo.ownerId]) {
      memberMap[todo.ownerId] = {
        ownerId: todo.ownerId,
        ownerName: todo.ownerName,
        todos: [],
      };
    }
    memberMap[todo.ownerId].todos.push(todo);
  });
  const members = Object.values(memberMap);

  const toggleExpand = (ownerId) => {
    setExpandedUserId(expandedUserId === ownerId ? null : ownerId);
  };

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto" }}>
      <h3>グループの進捗</h3>

      {members.length === 0 && (
        <p style={{ color: "gray", textAlign: "center" }}>
          まだ誰もtodoを追加していません
        </p>
      )}

      {members.map((member) => {
        const total = member.todos.length;
        const doneCount = member.todos.filter((t) => t.done).length;
        const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);
        const isExpanded = expandedUserId === member.ownerId;
        const isMe = member.ownerId === currentUserId;

        return (
          <div
            key={member.ownerId}
            style={{
              border: "1px solid #eee",
              borderRadius: "8px",
              padding: "10px",
              marginBottom: "10px",
            }}
          >
            <div
              onClick={() => toggleExpand(member.ownerId)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                cursor: "pointer",
              }}
            >
              <span style={{ fontWeight: "bold" }}>
                {member.ownerName}
                {isMe && <span style={{ color: "gray", fontWeight: "normal" }}> (自分)</span>}
              </span>
              <span style={{ fontSize: "14px", color: "#555" }}>
                {doneCount}/{total} 完了 ({percent}%)
              </span>
            </div>

            {/* 進捗バー */}
            <div style={{ background: "#eee", borderRadius: "4px", height: "6px", marginTop: "6px" }}>
              <div
                style={{
                  background: percent === 100 ? "#4caf50" : "#3366cc",
                  width: `${percent}%`,
                  height: "100%",
                  borderRadius: "4px",
                  transition: "width 0.3s",
                }}
              />
            </div>

            {/* 展開時: todoの中身一覧 */}
            {isExpanded && (
              <ul style={{ listStyle: "none", padding: 0, marginTop: "10px" }}>
                {member.todos.map((todo) => (
                  <li
                    key={todo.id}
                    style={{
                      padding: "6px 0",
                      borderTop: "1px solid #f0f0f0",
                      fontSize: "14px",
                      textDecoration: todo.done ? "line-through" : "none",
                      color: todo.done ? "gray" : "inherit",
                    }}
                  >
                    {todo.subject && (
                      <span style={{ color: "#3366cc", fontSize: "12px", marginRight: "4px" }}>
                        [{todo.subject}]
                      </span>
                    )}
                    {todo.text}
                    {todo.dueDate && (
                      <span style={{ color: "gray", fontSize: "12px", marginLeft: "6px" }}>
                        (期限: {todo.dueDate})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default GroupProgress;