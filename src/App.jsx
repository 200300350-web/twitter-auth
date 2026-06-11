import { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

// --- COMPONENTE 1: Ruta Protegida (El Cadenero) ---
// Si el usuario no está autenticado, lo redirige al login. Si lo está, le muestra el contenido.
const ProtectedRoute = ({ isAuth, children }) => {
  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// --- COMPONENTE 2: Pantalla de Login ---
const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const navigate = useNavigate();

  const manejarSubmit = (e) => {
    e.preventDefault();
    if (username.trim().length > 2) {
      onLogin(username);
      navigate('/'); // Redirige al timeline después del login
    }
  };

  return (
    <div style={styles.loginContainer}>
      <div style={styles.loginCard}>
        <h1 style={styles.logo}>🔪 GastroNet</h1>
        <p style={styles.subtext}>La red para profesionales de la hospitalidad</p>
        <form onSubmit={manejarSubmit} style={styles.form}>
          <input
            type="text"
            placeholder="Ingresa tu usuario (Ej. ChefDiego)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
          />
          <button type="submit" style={styles.btnPrimary}>Entrar a la Cocina</button>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENTE 3: El Clon de Twitter (Timeline) ---
const Timeline = ({ usuario, onLogout }) => {
  const [tweets, setTweets] = useState([
    { id: 1, autor: 'SousChef_99', texto: 'Acabamos de terminar un servicio de 200 cubiertos impecable. ¡Buen trabajo al equipo!' },
    { id: 2, autor: 'GastroAdmin', texto: 'Las mermas se redujeron un 15% este mes implementando el nuevo sistema de inventario.' }
  ]);
  const [nuevoTweet, setNuevoTweet] = useState('');

  const publicarTweet = (e) => {
    e.preventDefault();
    if (!nuevoTweet.trim()) return;

    const tweet = {
      id: Date.now(),
      autor: usuario,
      texto: nuevoTweet
    };

    setTweets([tweet, ...tweets]);
    setNuevoTweet('');
  };

  return (
    <div style={styles.timelineContainer}>
      <header style={styles.header}>
        <h2 style={styles.logo}>🔪 GastroNet</h2>
        <div style={styles.userSection}>
          <span style={styles.usernameBadge}>👤 {usuario}</span>
          <button onClick={onLogout} style={styles.btnSecondary}>Salir</button>
        </div>
      </header>

      <main style={styles.feed}>
        <form onSubmit={publicarTweet} style={styles.tweetForm}>
          <textarea
            placeholder="¿Qué está pasando en el servicio hoy?"
            value={nuevoTweet}
            onChange={(e) => setNuevoTweet(e.target.value)}
            style={styles.textarea}
            rows="3"
          />
          <div style={styles.tweetAction}>
            <button type="submit" style={styles.btnPrimary}>Publicar</button>
          </div>
        </form>

        <div style={styles.listaTweets}>
          {tweets.map((tweet) => (
            <div key={tweet.id} style={styles.tweetCard}>
              <h4 style={styles.tweetAuthor}>{tweet.autor}</h4>
              <p style={styles.tweetText}>{tweet.texto}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL ---
function App() {
  // Leer el usuario desde localStorage de forma perezosa para evitar
  // llamar a setState sincronamente dentro de un efecto al montar.
  const [usuarioActivo, setUsuarioActivo] = useState(() => localStorage.getItem('gastroUser') || '');
  const [isAuth, setIsAuth] = useState(() => Boolean(localStorage.getItem('gastroUser')));

  const iniciarSesion = (nombreUsuario) => {
    setIsAuth(true);
    setUsuarioActivo(nombreUsuario);
    localStorage.setItem('gastroUser', nombreUsuario); // Simulamos persistencia
  };

  const cerrarSesion = () => {
    setIsAuth(false);
    setUsuarioActivo('');
    localStorage.removeItem('gastroUser');
  };

  return (
    <Router>
      <Routes>
        {/* Ruta Pública */}
        <Route 
          path="/login" 
          element={
            isAuth ? <Navigate to="/" /> : <Login onLogin={iniciarSesion} />
          } 
        />

        {/* Ruta Protegida */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute isAuth={isAuth}>
              <Timeline usuario={usuarioActivo} onLogout={cerrarSesion} />
            </ProtectedRoute>
          } 
        />

        {/* Ruta comodín */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

// --- ESTILOS ---
const styles = {
  loginContainer: { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6', fontFamily: 'system-ui' },
  loginCard: { backgroundColor: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', textAlign: 'center', width: '100%', maxWidth: '400px' },
  logo: { color: '#111827', margin: '0 0 10px 0' },
  subtext: { color: '#6b7280', marginBottom: '30px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem' },
  btnPrimary: { backgroundColor: '#10b981', color: 'white', padding: '12px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' },
  btnSecondary: { backgroundColor: '#ef4444', color: 'white', padding: '8px 16px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' },
  timelineContainer: { minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui' },
  header: { backgroundColor: 'white', padding: '15px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e5e7eb' },
  userSection: { display: 'flex', alignItems: 'center', gap: '15px' },
  usernameBadge: { fontWeight: 'bold', color: '#374151', backgroundColor: '#f3f4f6', padding: '6px 12px', borderRadius: '20px' },
  feed: { maxWidth: '600px', margin: '30px auto', padding: '0 20px' },
  tweetForm: { backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', marginBottom: '20px' },
  textarea: { width: '100%', border: 'none', borderBottom: '1px solid #e5e7eb', outline: 'none', resize: 'none', fontSize: '1.1rem', marginBottom: '10px' },
  tweetAction: { display: 'flex', justifyContent: 'flex-end' },
  listaTweets: { display: 'flex', flexDirection: 'column', gap: '15px' },
  tweetCard: { backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' },
  tweetAuthor: { margin: '0 0 10px 0', color: '#111827' },
  tweetText: { margin: 0, color: '#4b5563', lineHeight: '1.5' }
};

export default App;