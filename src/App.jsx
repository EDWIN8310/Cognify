import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Summary from './pages/Summary';
import Quiz from './pages/Quiz';
import Flashcards from './pages/Flashcards';
import Revision from './pages/Revision';
import ExamMode from './pages/ExamMode';
import Login from './pages/Login';
import Settings from './pages/Settings';
import { initGemini, initGroq, setProvider } from './services/gemini';
import { getApiKey, getGroqApiKey, getAiProvider } from './services/storage';

export const AppContext = createContext();

export const useApp = () => useContext(AppContext);

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentNotes, setCurrentNotes] = useState('');
  const [user, setUser] = useState(null);
  const [sessions, setSessions] = useState([]);

  // Auto-initialize saved AI provider on startup
  useEffect(() => {
    const prov = getAiProvider();
    setProvider(prov);
    const geminiKey = getApiKey();
    const groqKey = getGroqApiKey();
    if (geminiKey) initGemini(geminiKey);
    if (groqKey) initGroq(groqKey);
  }, []);

  const value = {
    currentNotes,
    setCurrentNotes,
    user,
    setUser,
    sessions,
    setSessions,
    sidebarOpen,
    setSidebarOpen,
  };

  return (
    <AppContext.Provider value={value}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <div className="flex h-screen overflow-hidden">
                <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
                <div className="flex-1 flex flex-col overflow-hidden">
                  <TopBar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
                  <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/upload" element={<Upload />} />
                      <Route path="/summary" element={<Summary />} />
                      <Route path="/quiz" element={<Quiz />} />
                      <Route path="/flashcards" element={<Flashcards />} />
                      <Route path="/revision" element={<Revision />} />
                      <Route path="/exam" element={<ExamMode />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                  </main>
                </div>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </AppContext.Provider>
  );
}

export default App;
