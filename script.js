/* DOM ELEMENT SELECTION*/
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const themeToggle = document.getElementById("themeToggle");

const loadingSkeleton = document.getElementById("loadingSkeleton");
const errorMessage = document.getElementById("errorMessage");

const profileCard = document.getElementById("profileCard");
const avatar = document.getElementById("avatar");
const userName = document.getElementById("userName");
const userBio = document.getElementById("userBio");
const joinDate = document.getElementById("joinDate");
const repoCount = document.getElementById("repoCount");
const followers = document.getElementById("followers");
const profileLink = document.getElementById("profileLink");

const repoList = document.getElementById("repoList");


/* EVENT LISTENERS */

searchBtn.addEventListener("click", () => {
  handleSearch();
});

resetBtn.addEventListener("click", () => {
  resetApplication();
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});

themeToggle.addEventListener("click", () => {
  toggleTheme();
});


/* MAIN SEARCH HANDLER */

async function handleSearch() {
  const username = searchInput.value.trim();

  if (username.length === 0) {
    return;
  }

  resetUI();
  showLoading();

  try {
    const userData = await fetchGitHubUser(username);

    renderUserProfile(userData);

    await fetchAndRenderRepositories(userData.repos_url);

  } catch (error) {
    showError();
  } finally {
    hideLoading();
  }
}


/* FETCH USER DATA FROM GITHUB */

async function fetchGitHubUser(username) {
  const apiUrl = `https://api.github.com/users/${username}`;

  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error("User not found");
  }

  const data = await response.json();
  return data;
}


/*  RENDER USER PROFILE DATA */

function renderUserProfile(data) {
  avatar.src = data.avatar_url;
  avatar.alt = `${data.login} avatar`;

  userName.textContent = data.name || data.login;

  userBio.textContent = data.bio
    ? data.bio
    : "This user has not added a bio.";

  joinDate.textContent =
    "Joined: " + formatDate(data.created_at);

  repoCount.textContent =
    "Repositories: " + data.public_repos;

  followers.textContent =
    "Followers: " + data.followers;

  profileLink.href = data.html_url;

  profileCard.style.display = "block";
}


/* FETCH & RENDER REPOSITORIES */

async function fetchAndRenderRepositories(reposUrl) {
  const response = await fetch(reposUrl);
  const repos = await response.json();

  repoList.innerHTML = "";

  const sortedRepos = repos.sort((a, b) => {
    return new Date(b.created_at) - new Date(a.created_at);
  });

  const latestRepos = sortedRepos.slice(0, 5);

  if (latestRepos.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No repositories available.";
    repoList.appendChild(li);
    return;
  }

  latestRepos.forEach((repo) => {
    const li = document.createElement("li");

    const link = document.createElement("a");
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = repo.name;

    li.appendChild(link);
    repoList.appendChild(li);
  });
}


/*  UI STATE HELPERS */

function showLoading() {
  loadingSkeleton.style.display = "block";
}

function hideLoading() {
  loadingSkeleton.style.display = "none";
}

function showError() {
  errorMessage.style.display = "block";
}

function resetUI() {
  errorMessage.style.display = "none";
  profileCard.style.display = "none";
  repoList.innerHTML = "";
}

function resetApplication() {
  searchInput.value = "";
  resetUI();
}


/* DATE FORMATTER (HUMAN READABLE) */

function formatDate(dateString) {
  const options = {
    day: "numeric",
    month: "short",
    year: "numeric"
  };

  return new Date(dateString).toLocaleDateString(
    "en-IN",
    options
  );
}


/* THEME TOGGLE LOGIC */

function toggleTheme() {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    themeToggle.textContent = "☀️";
  } else {
    themeToggle.textContent = "🌙";
  }
}

