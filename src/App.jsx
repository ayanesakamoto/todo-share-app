import { useState, useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import Login from './Login'
import GroupSetup from './GroupSetup'
import TodoList from './TodoList'
import GroupProgress from './GroupProgress'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [nickname, setNickname] = useState('')
  const [groupId, setGroupId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('mine')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // ユーザー情報(ニックネーム、参加中のグループ)をFirestoreから取得
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid))
        if (userDoc.exists()) {
          const data = userDoc.data()
          setNickname(data.displayName || '')
          setGroupId(data.groupId || null)
        }
      }
      setUser(currentUser)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const handleLogout = () => {
    signOut(auth)
  }

  if (loading) {
    return <p style={{ textAlign: 'center', marginTop: '80px' }}>読み込み中...</p>
  }

  if (!user) {
    return <Login onLogin={(loggedInUser) => setUser(loggedInUser)} />
  }

  if (!groupId) {
    return (
      <GroupSetup
        user={user}
        nickname={nickname}
        onGroupReady={(newGroupId) => setGroupId(newGroupId)}
      />
    )
  }

// グループ参加済み
  return (
    <div style={{ maxWidth: '500px', margin: '40px auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2>ようこそ、{nickname}さん!</h2>
        <button onClick={handleLogout} style={{ padding: '6px 12px' }}>
          ログアウト
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
        <button
          onClick={() => setView('mine')}
          style={{
            padding: '8px 16px',
            fontWeight: view === 'mine' ? 'bold' : 'normal',
            borderBottom: view === 'mine' ? '2px solid #333' : '2px solid transparent',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          自分のTodo
        </button>
        <button
          onClick={() => setView('group')}
          style={{
            padding: '8px 16px',
            fontWeight: view === 'group' ? 'bold' : 'normal',
            borderBottom: view === 'group' ? '2px solid #333' : '2px solid transparent',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          グループの進捗
        </button>
      </div>

      {view === 'mine' ? (
        <TodoList user={user} nickname={nickname} groupId={groupId} />
      ) : (
        <GroupProgress groupId={groupId} currentUserId={user.uid} />
      )}
    </div>
  )
}

export default App