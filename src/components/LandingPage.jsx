import { useState } from 'react';
import { Github, Key, Wand2 } from 'lucide-react';
import './LandingPage.css';

export default function LandingPage({ onGenerate }) {
    const [username, setUsername] = useState('');
    const [apiKey, setApiKey] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (username.trim()) {
            onGenerate(username.trim(), apiKey.trim());
        }
    };

    return (
        <div className="landing-container animate-fade-in">
            <div className="hero-section text-center">
                <h1 className="hero-title text-gradient">
                    Developer Portfolio<br />Generator
                </h1>
                <p className="hero-subtitle">
                    Turn your GitHub profile into a stunning, professional portfolio in seconds.
                    Powered by AI (Groq).
                </p>
            </div>

            <div className="glass-panel form-card">
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="github-username">
                            <Github size={18} className="inline-icon" />
                            GitHub Username
                        </label>
                        <input
                            id="github-username"
                            type="text"
                            className="input"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="e.g., torvalds"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="groq-api-key">
                            <Key size={18} className="inline-icon" />
                            Groq API Key (Optional for better AI summaries)
                        </label>
                        <input
                            id="groq-api-key"
                            type="password"
                            className="input"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="gsk_..."
                        />
                        <small className="help-text">Get a free key at console.groq.com</small>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary generate-btn w-full"
                        disabled={!username.trim()}
                    >
                        <Wand2 size={20} />
                        Generate Portfolio
                    </button>
                </form>
            </div>
        </div>
    );
}
