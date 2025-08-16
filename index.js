const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const errorMessage = document.getElementById('errorMessage');
const loading = document.getElementById('loading');
const userInfo = document.getElementById('userInfo');
const reposSection = document.getElementById('reposSection');

// Event listeners
searchBtn.addEventListener('click', searchUser);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchUser();
    }
});

async function searchUser() {
    const username = searchInput.value.trim();
    
    if (!username) {
        showError('Por favor, digite um nome de usuário');
        return;
    }

    // Clear previous results
    clearResults();
    hideError();
    
    // Show loading
    loading.style.display = 'block';
    
    try {
        // Fetch user data
        const userResponse = await fetch(`https://api.github.com/users/${username}`);
        
        if (!userResponse.ok) {
            if (userResponse.status === 404) {
                throw new Error('Usuário não encontrado');
            }
            throw new Error('Erro ao buscar usuário');
        }
        
        const userData = await userResponse.json();
        
        // Fetch repositories
        const reposResponse = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`);
        
        if (!reposResponse.ok) {
            throw new Error('Erro ao buscar repositórios');
        }
        
        const reposData = await reposResponse.json();
        
        // Display results
        displayUserInfo(userData);
        displayRepositories(reposData);
        
    } catch (error) {
        showError(error.message);
    } finally {
        loading.style.display = 'none';
    }
}

function displayUserInfo(user) {
    document.getElementById('userAvatar').src = user.avatar_url;
    document.getElementById('userName').textContent = user.name || user.login;
    document.getElementById('userLogin').textContent = `@${user.login}`;
    document.getElementById('userBio').textContent = user.bio || 'Sem biografia';
    
    document.getElementById('followersCount').textContent = formatNumber(user.followers);
    document.getElementById('followingCount').textContent = formatNumber(user.following);
    document.getElementById('reposCount').textContent = formatNumber(user.public_repos);
    
    document.getElementById('userLocation').textContent = user.location ? `📍 ${user.location}` : '';
    document.getElementById('userCompany').textContent = user.company ? `🏢 ${user.company}` : '';
    document.getElementById('userBlog').textContent = user.blog ? `🌐 ${user.blog}` : '';
    
    document.getElementById('userProfile').href = user.html_url;
    
    userInfo.style.display = 'block';
}

function displayRepositories(repos) {
    const reposList = document.getElementById('reposList');
    reposList.innerHTML = '';
    
    if (repos.length === 0) {
        reposList.innerHTML = '<p>Este usuário não possui repositórios públicos.</p>';
        reposSection.style.display = 'block';
        return;
    }
    
    repos.forEach(repo => {
        const repoCard = createRepoCard(repo);
        reposList.appendChild(repoCard);
    });
    
    reposSection.style.display = 'block';
}

function createRepoCard(repo) {
    const card = document.createElement('div');
    card.className = 'repo-card';
    
    const languageColor = getLanguageColor(repo.language);
    
    card.innerHTML = `
        <div class="repo-name">${repo.name}</div>
        <div class="repo-description">${repo.description || 'Sem descrição'}</div>
        <div class="repo-stats">
            <div class="repo-stat">
                <span>⭐</span>
                <span>${formatNumber(repo.stargazers_count)}</span>
            </div>
            <div class="repo-stat">
                <span>🍴</span>
                <span>${formatNumber(repo.forks_count)}</span>
            </div>
            ${repo.language ? `
                <div class="repo-stat">
                    <span style="color: ${languageColor}">●</span>
                    <span>${repo.language}</span>
                </div>
            ` : ''}
        </div>
        <a href="${repo.html_url}" target="_blank" class="repo-link">Ver Repositório →</a>
    `;
    
    return card;
}

function formatNumber(num) {
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

function getLanguageColor(language) {
    const colors = {
        JavaScript: '#f1e05a',
        TypeScript: '#2b7489',
        Python: '#3572A5',
        Java: '#b07219',
        'C++': '#f34b7d',
        'C#': '#239120',
        PHP: '#4F5D95',
        Ruby: '#701516',
        Go: '#00ADD8',
        Rust: '#dea584',
        Swift: '#ffac45',
        Kotlin: '#F18E33',
        Dart: '#00B4AB',
        HTML: '#e34c26',
        CSS: '#563d7c',
        Shell: '#89e051',
        Vue: '#4FC08D',
        React: '#61dafb'
    };
    
    return colors[language] || '#586069';
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

function hideError() {
    errorMessage.style.display = 'none';
}

function clearResults() {
    userInfo.style.display = 'none';
    reposSection.style.display = 'none';
    document.getElementById('reposList').innerHTML = '';
}

// Clear error when user starts typing
searchInput.addEventListener('input', () => {
    if (errorMessage.style.display === 'block') {
        hideError();
    }
});
