import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [isSignUp, setIsSignUp] = useState(true);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isSignUp) {
        // 新規登録
        const result = await createUserWithEmailAndPassword(auth, email, password);
        // Firestoreにユーザー情報(ニックネーム)を保存
        await setDoc(doc(db, "users", result.user.uid), {
          displayName: nickname,
          email: result.user.email,
        });       
        onLogin(result.user);
      } else {
        // ログイン
        const result = await signInWithEmailAndPassword(auth, email, password);
        onLogin(result.user);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: "320px", margin: "80px auto", textAlign: "center" }}>
      <h2>{isSignUp ? "新規登録" : "ログイン"}</h2>
      <form onSubmit={handleSubmit}>
        {isSignUp && (
          <input
            type="text"
            placeholder="ニックネーム"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            required
            style={{ display: "block", width: "100%", marginBottom: "8px", padding: "8px" }}
          />
        )}
        <input
          type="email"
          placeholder="メールアドレス"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: "8px", padding: "8px" }}
        />
        <input
          type="password"
          placeholder="パスワード(6文字以上)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: "8px", padding: "8px" }}
        />
        {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
        <button type="submit" style={{ width: "100%", padding: "8px" }}>
          {isSignUp ? "登録する" : "ログインする"}
        </button>
      </form>
      <button
        onClick={() => setIsSignUp(!isSignUp)}
        style={{ marginTop: "12px", background: "none", border: "none", color: "blue", cursor: "pointer" }}
      >
        {isSignUp ? "すでにアカウントをお持ちの方はこちら" : "新規登録はこちら"}
      </button>
    </div>
  );
}

export default Login;