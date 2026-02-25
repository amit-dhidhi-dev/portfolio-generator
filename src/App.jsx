import { useState } from 'react'
import { Github, Key, Wand2, Download } from 'lucide-react'
import LandingPage from './components/LandingPage'
import PortfolioPreview from './components/PortfolioPreview'
import './App.css'

function App() {
  const [appState, setAppState] = useState('landing') // 'landing', 'generating', 'preview'
  const [portfolioData, setPortfolioData] = useState(null)

  const handleGenerate = async (username, apiKey) => {
    setAppState('generating')
    try {
      // Mock generation for now
      setTimeout(() => {
        setPortfolioData({
          username,
          hasApiKey: !!apiKey,
        })
        setAppState('preview')
      }, 2000)
    } catch (error) {
      console.error(error)
      setAppState('landing')
    }
  }

  const handleReset = () => {
    setAppState('landing')
    setPortfolioData(null)
  }

  return (
    <div className="app-container">
      {/* Background blobs for premium feel */}
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>

      <main className="main-content">
        {appState === 'landing' && <LandingPage onGenerate={handleGenerate} />}

        {appState === 'generating' && (
          <div className="generating-state flex flex-col items-center justify-center gap-4 animate-fade-in">
            <div className="glass-panel text-center">
              <div className="spinner mb-4" style={{ width: '40px', height: '40px', borderWidth: '4px', borderColor: 'var(--primary) transparent transparent transparent' }}></div>
              <h3>Analyzing GitHub Profile...</h3>
              <p>Our AI is crafting your professional portfolio</p>
            </div>
          </div>
        )}

        {appState === 'preview' && portfolioData && (
          <PortfolioPreview data={portfolioData} onReset={handleReset} />
        )}
      </main>
    </div>
  )
}

export default App
