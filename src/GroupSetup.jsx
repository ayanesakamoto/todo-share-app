import { useState } from "react";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

// ランダムな招待コード(6文字、英数字)を生成する関数
function generateInviteCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function GroupSetup({ user, nickname, onGroupReady }) {
  const [mode, setMode] = useState(null); // "create" or "join"
  const [inputCode, setInputCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdCode, setCreatedCode] = useState("");

  // グループを新規作成する
  const handleCreateGroup = async () => {
    setLoading(true);
    setError("");
    try {
      const inviteCode = generateInviteCode();

      // groupsコレクションに新しいグループを作成
      const groupRef = await addDoc(collection(db, "groups"), {
        inviteCode,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });

      // 自分をmembersサブコレクションに追加
      await setDoc(doc(db, "groups", groupRef.id, "members", user.uid), {
        displayName: nickname,
        joinedAt: serverTimestamp(),
      });

      // 自分のユーザー情報に「今いるグループ」を記録
      await setDoc(
        doc(db, "users", user.uid),
        { groupId: groupRef.id },
        { merge: true }
      );

      setCreatedCode(inviteCode);
      onGroupReady(groupRef.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 招待コードでグループに参加する
  const handleJoinGroup = async () => {
    setLoading(true);
    setError("");
    try {
      const code = inputCode.trim().toUpperCase();
      if (!code) {
        setError("招待コードを入力してください");
        setLoading(false);
        return;
      }

      // inviteCodeが一致するグループを検索
      const q = query(collection(db, "groups"), where("inviteCode", "==", code));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setError("その招待コードのグループが見つかりませんでした");
        setLoading(false);
        return;
      }

      const groupDoc = snapshot.docs[0];
      const groupId = groupDoc.id;

      // 自分をmembersサブコレクションに追加
      await setDoc(doc(db, "groups", groupId, "members", user.uid), {
        displayName: nickname,
        joinedAt: serverTimestamp(),
      });

      // 自分のユーザー情報に「今いるグループ」を記録
      await setDoc(
        doc(db, "users", user.uid),
        { groupId },
        { merge: true }
      );

      onGroupReady(groupId);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // グループ作成完了 → 招待コードを表示
  if (createdCode) {
    return (
      <div style={{ maxWidth: "320px", margin: "80px auto", textAlign: "center" }}>
        <h2>グループを作成しました!</h2>
        <p>この招待コードをみんなに共有してください:</p>
        <p style={{ fontSize: "28px", fontWeight: "bold", letterSpacing: "2px" }}>
          {createdCode}
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "320px", margin: "80px auto", textAlign: "center" }}>
      <h2>グループに参加しよう</h2>

      {!mode && (
        <>
          <button
            onClick={() => setMode("create")}
            style={{ width: "100%", padding: "10px", marginBottom: "8px" }}
          >
            グループを作る
          </button>
          <button
            onClick={() => setMode("join")}
            style={{ width: "100%", padding: "10px" }}
          >
            招待コードで参加する
          </button>
        </>
      )}

      {mode === "create" && (
        <div>
          <p>新しいグループを作成します。</p>
          <button onClick={handleCreateGroup} disabled={loading} style={{ padding: "10px 20px" }}>
            {loading ? "作成中..." : "作成する"}
          </button>
          <br />
          <button
            onClick={() => setMode(null)}
            style={{ marginTop: "8px", background: "none", border: "none", color: "gray" }}
          >
            戻る
          </button>
        </div>
      )}

      {mode === "join" && (
        <div>
          <input
            type="text"
            placeholder="招待コード"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            style={{ display: "block", width: "100%", marginBottom: "8px", padding: "8px", textAlign: "center" }}
          />
          <button onClick={handleJoinGroup} disabled={loading} style={{ padding: "10px 20px" }}>
            {loading ? "参加中..." : "参加する"}
          </button>
          <br />
          <button
            onClick={() => setMode(null)}
            style={{ marginTop: "8px", background: "none", border: "none", color: "gray" }}
          >
            戻る
          </button>
        </div>
      )}

      {error && <p style={{ color: "red", fontSize: "14px", marginTop: "12px" }}>{error}</p>}
    </div>
  );
}

export default GroupSetup;