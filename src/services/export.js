import JSZip from 'jszip';

export async function exportPortfolio(portfolioData) {
    const zip = new JSZip();
    const { profile, topRepos, ai } = portfolioData;

    // Render the HTML Template
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${profile.name} - Developer Portfolio</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body>
    <div class="app-container">
        <!-- Background elements -->
        <div class="bg-blob blob-1"></div>
        <div class="bg-blob blob-2"></div>
        
        <main class="main-content">
            <div class="portfolio-template glass-panel animate-fade-in">
                
                <!-- Header / Hero -->
                <header class="portfolio-hero text-center mb-12 flex-col items-center">
                    ${profile.avatar ? `<img src="${profile.avatar}" alt="${profile.name}" class="avatar pulse-animation" />` : ''}
                    <h1 class="name-title text-gradient">${profile.name}</h1>
                    <h2 class="headline text-muted">${ai.professionalHeadline}</h2>
                    
                    <div class="social-links flex justify-center gap-4 mt-6">
                        <a href="https://github.com/${profile.login || profile.name}" target="_blank" rel="noreferrer" class="social-icon">
                            <i data-lucide="github"></i>
                        </a>
                        ${profile.twitter ? `
                        <a href="https://twitter.com/${profile.twitter}" target="_blank" rel="noreferrer" class="social-icon">
                            <i data-lucide="twitter"></i>
                        </a>` : ''}
                        ${profile.blog ? `
                        <a href="${profile.blog}" target="_blank" rel="noreferrer" class="social-icon">
                            <i data-lucide="globe"></i>
                        </a>` : ''}
                    </div>
                </header>

                <!-- About Section -->
                <section class="portfolio-section mb-12">
                    <h3 class="section-title">About Me</h3>
                    <div class="about-content p-6 glass-panel-light">
                        <p class="whitespace-pre-wrap leading-relaxed">${ai.aboutMe.replace(/\n/g, '<br>')}</p>
                        
                        <div class="skills-container flex gap-4 mt-6 flex-wrap">
                            ${ai.skills.map(skill => `<span class="skill-badge">${skill}</span>`).join('')}
                        </div>
                    </div>
                </section>

                <!-- Projects Section -->
                <section class="portfolio-section">
                    <h3 class="section-title">Featured Projects</h3>
                    <div class="projects-grid mt-6">
                        ${topRepos.map(repo => {
        const enhanced = ai.enhancedProjects?.find(p => p.name.toLowerCase() === repo.name.toLowerCase());
        const description = enhanced ? enhanced.shortSummary : (repo.description || '');
        return `
                            <div class="project-card glass-panel-light hover-glow">
                                <div class="project-header flex justify-between items-start mb-4">
                                    <h4 class="project-title text-gradient m-0">${repo.name}</h4>
                                    <a href="${repo.url}" target="_blank" rel="noreferrer" class="github-link">
                                        <i data-lucide="external-link"></i>
                                    </a>
                                </div>
                                <p class="project-desc flex-1">${description}</p>
                                
                                <div class="project-footer mt-4 flex justify-between items-center text-sm text-muted">
                                    <span class="language flex items-center gap-2">
                                        <span class="lang-dot" style="background-color: ${getLanguageColor(repo.language)}"></span>
                                        ${repo.language || 'Code'}
                                    </span>
                                    <span class="stars">⭐ ${repo.stars}</span>
                                </div>
                            </div>
                            `;
    }).join('')}
                    </div>
                </section>
                
            </div>
        </main>
    </div>
    
    <script>
      lucide.createIcons();
    </script>
</body>
</html>
  `;

    // Provide the CSS that mimics what we see in the React app
    const cssContent = `
:root {
  --primary: #6366f1;
  --primary-hover: #4f46e5;
  --secondary: #8b5cf6;
  --background: #0f172a;
  --surface: #1e293b;
  --surface-hover: #334155;
  --text-main: #f8fafc;
  --text-muted: #94a3b8;
  --glass-bg: rgba(30, 41, 59, 0.7);
  --glass-border: rgba(255, 255, 255, 0.1);
  --border-radius: 12px;
  --transition: all 0.3s ease;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background-color: var(--background);
  color: var(--text-main);
  min-height: 100vh;
  line-height: 1.5;
  overflow-x: hidden;
}

/* Utilities */
.text-gradient {
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.text-muted { color: var(--text-muted); }
.text-center { text-align: center; }
.mb-4 { margin-bottom: 1rem; }
.mb-12 { margin-bottom: 3rem; }
.mt-4 { margin-top: 1rem; }
.mt-6 { margin-top: 1.5rem; }
.m-0 { margin: 0; }
.p-6 { padding: 1.5rem; }
.flex { display: flex; }
.flex-col { flex-direction: column; }
.items-center { align-items: center; }
.items-start { align-items: flex-start; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }
.gap-2 { gap: 0.5rem; }
.gap-4 { gap: 1rem; }
.flex-1 { flex: 1; }
.flex-wrap { flex-wrap: wrap; }
.whitespace-pre-wrap { white-space: pre-wrap; }
.leading-relaxed { line-height: 1.625; }

/* Layout blobs */
.app-container { min-height: 100vh; position: relative; overflow: hidden; display: flex; flex-direction: column; }
.bg-blob { position: absolute; border-radius: 50%; filter: blur(80px); z-index: -1; opacity: 0.5; }
.blob-1 { top: -10%; left: -10%; width: 50vw; height: 50vw; background: var(--primary); animation: float 20s infinite alternate; }
.blob-2 { bottom: -10%; right: -10%; width: 40vw; height: 40vw; background: var(--secondary); animation: float 15s infinite alternate-reverse; }
@keyframes float { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(5%, 5%) scale(1.1); } }

.main-content {
  flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center;
  padding: 2rem; width: 100%; max-width: 1200px; margin: 0 auto; z-index: 1;
}

/* Portfolio Styles */
.glass-panel {
  background: var(--glass-bg); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--glass-border); border-radius: var(--border-radius);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}
.portfolio-template { padding: 4rem 2rem; width: 100%; }
.avatar { width: 150px; height: 150px; border-radius: 50%; border: 4px solid var(--primary); margin-bottom: 1.5rem; object-fit: cover; background: var(--surface); }
.pulse-animation { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4); animation: pulse 2s infinite; }
@keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4); } 70% { box-shadow: 0 0 0 20px rgba(99, 102, 241, 0); } 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); } }

.name-title { font-size: 3rem; font-weight: 800; margin-bottom: 0.5rem; }
.headline { font-size: 1.5rem; font-weight: 400; max-width: 800px; margin: 0 auto; }
.social-icon { color: var(--text-muted); transition: var(--transition); padding: 0.5rem; border-radius: 50%; background: var(--surface); display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; }
.social-icon:hover { color: var(--primary); transform: translateY(-3px); background: var(--surface-hover); }

.section-title { position: relative; display: inline-block; margin-bottom: 2rem; font-size: 1.5rem; }
.section-title::after { content: ''; position: absolute; bottom: -0.5rem; left: 0; width: 50%; height: 3px; background: linear-gradient(90deg, var(--primary), transparent); border-radius: 2px; }

.glass-panel-light { background: rgba(30, 41, 59, 0.4); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: var(--border-radius); transition: var(--transition); }
.skill-badge { padding: 0.5rem 1rem; background: rgba(99, 102, 241, 0.1); color: var(--primary); border: 1px solid rgba(99, 102, 241, 0.2); border-radius: 20px; font-size: 0.875rem; font-weight: 500; }

.projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
.project-card { padding: 1.5rem; display: flex; flex-direction: column; }
.hover-glow:hover { transform: translateY(-5px); box-shadow: 0 10px 30px -10px rgba(99, 102, 241, 0.3); border-color: rgba(99, 102, 241, 0.3); }

.project-title { font-size: 1.25rem; font-weight: 600; }
.github-link { color: var(--text-muted); transition: var(--transition); }
.github-link:hover { color: var(--text-main); }
.project-desc { font-size: 0.95rem; color: var(--text-muted); line-height: 1.5; }
.lang-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }

.animate-fade-in { animation: fadeIn 0.5s ease forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

@media (max-width: 768px) {
  .projects-grid { grid-template-columns: 1fr; }
  .portfolio-template { padding: 2rem 1rem; }
  .name-title { font-size: 2.5rem; }
  .headline { font-size: 1.25rem; }
}
  `;

    zip.file("index.html", htmlContent);
    zip.file("style.css", cssContent);

    const content = await zip.generateAsync({ type: "blob" });

    // Create download link
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.name.replace(/\s+/g, '-').toLowerCase()}-portfolio.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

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
