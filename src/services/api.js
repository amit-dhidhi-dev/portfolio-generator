// API integrations

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama3-8b-8192';

export async function fetchGithubData(username) {
    try {
        const [profileRes, reposRes] = await Promise.all([
            fetch(`https://api.github.com/users/${username}`),
            fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`)
        ]);

        if (!profileRes.ok) throw new Error('GitHub user not found');

        const profile = await profileRes.json();
        const repos = await reposRes.json();

        // Filter out forks and get top 6 by stars to highlight
        const originalRepos = repos.filter(repo => !repo.fork);
        const topRepos = [...originalRepos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 6);

        return {
            profile: {
                name: profile.name || profile.login,
                bio: profile.bio || '',
                avatar: profile.avatar_url,
                location: profile.location || 'Planet Earth',
                blog: profile.blog,
                twitter: profile.twitter_username,
                public_repos: profile.public_repos,
                followers: profile.followers,
            },
            topRepos: topRepos.map(r => ({
                name: r.name,
                description: r.description || '',
                url: r.html_url,
                homepage: r.homepage,
                stars: r.stargazers_count,
                language: r.language,
                topics: r.topics || []
            })),
            allRepos: originalRepos.map(r => ({ name: r.name, description: r.description, language: r.language }))
        };
    } catch (error) {
        console.error("Error fetching GitHub Data:", error);
        throw error;
    }
}

export async function generateAISummary(githubData, apiKey) {
    if (!apiKey) {
        return generateFallbackSummary(githubData);
    }

    try {
        const prompt = `
    You are an expert tech recruiter and portfolio copywriter.
    Review the following GitHub developer profile and their top projects.
    
    Profile Name: ${githubData.profile.name}
    Current Bio: ${githubData.profile.bio}
    
    Top Projects:
    ${githubData.topRepos.map(r => `- ${r.name}: ${r.description} (${r.language})`).join('\n')}
    
    Other Tech Stack: ${[...new Set(githubData.allRepos.map(r => r.language).filter(Boolean))].join(', ')}

    Please generate a JSON object ONLY with the following structure:
    {
      "professionalHeadline": "A catchy, impressive ONE-LINE professional title (e.g. 'Full-Stack Developer Specializing in React & Node')",
      "aboutMe": "A compelling 2-3 paragraph professional bio highlighting their main strengths, languages, and what they build based on the repos.",
      "skills": ["Array of top 6-8 most used or significant technologies/languages"],
      "enhancedProjects": [
         // Array matching the input Top Projects exactly in order, but with enhanced descriptions
         {
           "name": "(repo name)",
           "shortSummary": "A powerful 1-2 sentence marketing-style summary of the project."
         }
      ]
    }
    
    Keep the JSON strictly valid with no markdown wrappers or extra text.
    `;

        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: DEFAULT_MODEL,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.3,
                response_format: { type: "json_object" }
            })
        });

        if (!response.ok) {
            throw new Error('Failed to generate summary with AI');
        }

        const data = await response.json();
        const content = JSON.parse(data.choices[0].message.content);

        return content;

    } catch (error) {
        console.error("AI Generation Error:", error);
        return generateFallbackSummary(githubData);
    }
}

function generateFallbackSummary(githubData) {
    // If no API key or AI fails, provide a good fallback
    const languages = [...new Set(githubData.allRepos.map(r => r.language).filter(Boolean))];
    const primaryLang = languages[0] || 'Software';

    return {
        professionalHeadline: `Passionate ${primaryLang} Developer & Open Source Contributor`,
        aboutMe: `${githubData.profile.bio || `I'm an active developer building tools and applications.`} My primary focus involves working with ${languages.slice(0, 3).join(', ')}. Check out my projects below to see what I've been working on.`,
        skills: languages.slice(0, 8),
        enhancedProjects: githubData.topRepos.map(r => ({
            name: r.name,
            shortSummary: r.description || `A project built with ${r.language || 'various technologies'}.`
        }))
    };
}
