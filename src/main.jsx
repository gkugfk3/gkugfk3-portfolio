import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import App from './App.jsx'
import ASCIIVisualizer from './playground/AudioVisualizer.jsx'
import PixelEditor from './playground/PixelEditor.jsx'
import { HashRouter, Routes, Route } from "react-router-dom"; // Changed from BrowserRouter
import WorkPolicy from './misc/policy.jsx'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <HashRouter>  {/* Changed from BrowserRouter */}
            <Routes>
                <Route path="/" element={<App />} />
                <Route path="/playground/AudioVisualizer" element={<ASCIIVisualizer />} />
                <Route path="/playground/PixelEditor" element={<PixelEditor />} />
                <Route path="/policy/work_policy" element={<WorkPolicy />} />
            </Routes>
        </HashRouter>
    </StrictMode>
)