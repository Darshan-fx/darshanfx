const DEFAULT_REPO = "Darshan-fx/darshanfx";
const DEFAULT_BRANCH = "main";

function getConfig() {
  const token = process.env.GITHUB_TOKEN || "";
  const repo = process.env.GITHUB_REPO || DEFAULT_REPO;
  const branch = process.env.GITHUB_BRANCH || DEFAULT_BRANCH;
  return { token, repo, branch, configured: Boolean(token && repo.includes("/")) };
}

function encodeRepoPath(filePath) {
  return filePath
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

async function githubRequest(url, options = {}) {
  const { token } = getConfig();
  return fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "darshanfx-admin",
      ...(options.headers || {}),
    },
  });
}

async function getFile(filePath) {
  const { repo, branch, configured } = getConfig();
  if (!configured) {
    throw new Error("GITHUB_NOT_CONFIGURED");
  }
  const url = `https://api.github.com/repos/${repo}/contents/${encodeRepoPath(filePath)}?ref=${encodeURIComponent(branch)}`;
  const res = await githubRequest(url);
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GITHUB_GET_FAILED:${res.status}:${text.slice(0, 200)}`);
  }
  return res.json();
}

async function putFile(filePath, contentBase64, commitMessage) {
  const { repo, branch, configured } = getConfig();
  if (!configured) {
    throw new Error("GITHUB_NOT_CONFIGURED");
  }

  const existing = await getFile(filePath);
  const url = `https://api.github.com/repos/${repo}/contents/${encodeRepoPath(filePath)}`;
  const body = {
    message: commitMessage,
    content: contentBase64,
    branch,
    ...(existing?.sha ? { sha: existing.sha } : {}),
  };

  const res = await githubRequest(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GITHUB_PUT_FAILED:${res.status}:${text.slice(0, 200)}`);
  }

  return res.json();
}

module.exports = {
  getConfig,
  getFile,
  putFile,
};
