import { useState, useEffect } from 'react';
import { Download, ArrowLeft, ExternalLink, Github, Mail, MapPin, Twitter, Globe } from 'lucide-react';
import { fetchGithubData, generateAISummary } from '../services/api';
import './PortfolioPreview.css';

export default function PortfolioPreview({ data, onReset }) {
    const [portfolio, setPortfolio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        async function loadData() {
            try {
                setLoading(true);
                const { username, hasApiKey } = data;

                // Use full dummy api key mapping if testing internally, else pass the real key.
                // For standard flow, we pass API key stored in App state if provided (data doesn't pass the key string yet, so we will update App to pass it)
                const githubData = await fetchGithubData(username);
                const aiSummary = await generateAISummary(githubData, data.apiKey);

                setPortfolio({
                    ...githubData,
                    ai: aiSummary
                });

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [data]);

    const handleExport = async () => {
        setExporting(true);
        // Export logic to be implemented
        setTimeout(() => {
            alert("Export functionality coming next!");
            setExporting(false);
        }, 1000);
    };

    if (loading) return null; // Handled by generating state in App

    if (error) {
        return (
            <div className="error-container glass-panel text-center animate-fade-in">
                <h3 className="text-danger mb-4">Oops! Something went wrong</h3>
                <p>{error}</p>
                <button onClick={onReset} className="btn btn-primary mt-6">Try Again</button>
            </div>
        );
    }

    const { profile, topRepos, ai } = portfolio;

    // Render the actual portfolio
    return (
        <div className="preview-container animate-fade-in">
            <div className="preview-header flex justify-between items-center glass-panel mb-8">
                <div>
                    <h2 className="text-gradient m-0">Portfolio Preview</h2>
                    <p className="m-0 text-sm">Review your generated site before exporting</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={onReset} className="btn" style={{ background: 'rgba(255,255,255,0.1)' }}>
                        <ArrowLeft size={18} className="mr-2" /> Back
                    </button>
                    <button
                        onClick={handleExport}
                        className="btn btn-primary"
                        disabled={exporting}
                    >
                        {exporting ? <span className="spinner mr-2" /> : <Download size={18} className="mr-2" />}
                        {exporting ? 'Exporting...' : 'Export Site (ZIP)'}
                    </button>
                </div>
            </div>

            {/* The actual portfolio template starts here */}
            <div className="portfolio-template glass-panel">

                {/* Header / Hero */}
                <header className="portfolio-hero text-center mb-12 flex-col items-center">
                    {profile.avatar && (
                        <img src={profile.avatar} alt={profile.name} className="avatar pulse-animation" />
                    )}
                    <h1 className="name-title text-gradient">{profile.name}</h1>
                    <h2 className="headline text-muted">{ai.professionalHeadline}</h2>

                    <div className="social-links flex justify-center gap-4 mt-6">
                        <a href={`https://github.com/${data.username}`} target="_blank" rel="noreferrer" className="social-icon">
                            <Github size={20} />
                        </a>
                        {profile.twitter && (
                            <a href={`https://twitter.com/${profile.twitter}`} target="_blank" rel="noreferrer" className="social-icon">
                                <Twitter size={20} />
                            </a>
                        )}
                        {profile.blog && (
                            <a href={profile.blog} target="_blank" rel="noreferrer" className="social-icon">
                                <Globe size={20} />
                            </a>
                        )}
                    </div>
                </header>

                {/* About Section */}
                <section className="portfolio-section mb-12">
                    <h3 className="section-title">About Me</h3>
                    <div className="about-content p-6 glass-panel-light">
                        <p className="whitespace-pre-wrap leading-relaxed">{ai.aboutMe}</p>

                        <div className="skills-container flex gap-4 mt-6 flex-wrap">
                            {ai.skills.map(skill => (
                                <span key={skill} className="skill-badge">{skill}</span>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Projects Section */}
                <section className="portfolio-section">
                    <h3 className="section-title">Featured Projects</h3>
                    <div className="projects-grid mt-6">
                        {topRepos.map((repo, idx) => {
                            // Find matching enhanced description from AI, or fallback to standard description
                            const enhanced = ai.enhancedProjects?.find(p => p.name.toLowerCase() === repo.name.toLowerCase());
                            const description = enhanced ? enhanced.shortSummary : repo.description;

                            return (
                                <div key={repo.name} className="project-card glass-panel-light hover-glow">
                                    <div className="project-header flex justify-between items-start mb-4">
                                        <h4 className="project-title text-gradient m-0">{repo.name}</h4>
                                        <a href={repo.url} target="_blank" rel="noreferrer" className="github-link">
                                            <ExternalLink size={18} />
                                        </a>
                                    </div>
                                    <p className="project-desc flex-1">{description}</p>

                                    <div className="project-footer mt-4 flex justify-between items-center text-sm text-muted">
                                        <span className="language flex items-center gap-2">
                                            <span className="lang-dot" style={{ backgroundColor: getLanguageColor(repo.language) }}></span>
                                            {repo.language || 'Code'}
                                        </span>
                                        <span className="stars">⭐ {repo.stars}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

            </div>
        </div>
    );
}

// Simple helper for language colors
function getLanguageColor(lang) {
    const colors = {
        JavaScript: '#f1e05a',
        TypeScript: '#3178c6',
        Python: '#3572A5',
        HTML: '#e34c26',
        CSS: '#563d7c',
        Java: '#b07219',
        Rust: '#dea584',
        Go: '#00ADD8'
    };
    return colors[lang] || '#8b5cf6';
}
