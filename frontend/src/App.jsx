import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Upload from './pages/Upload'
import Interview from './pages/Interview'
import Scorecard from './pages/Scorecard'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"           element={<Upload />} />
        <Route path="/interview"  element={<Interview />} />
        <Route path="/scorecard"  element={<Scorecard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App