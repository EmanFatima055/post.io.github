const API = "https://jsonplaceholder.typicode.com";
const postsList = document.getElementById("posts-list");
const postsLoading = document.getElementById("posts-loading");
const postsError = document.getElementById("posts-error");
const postCount = document.getElementById("post-count");
const commentsEmpty = document.getElementById("comments-empty");
const commentsLoading = document.getElementById("comments-loading");
const commentsError = document.getElementById("comments-error");
const commentsContent = document.getElementById("comments-content");
const commentsList = document.getElementById("comments-list");
const selectedTitle = document.getElementById("selected-title");
const selectedExcerpt = document.getElementById("selected-excerpt");
const commentCount = document.getElementById("comment-count");
let posts = [];
let selectedPostId = null;

// async/await makes asynchronous fetch code easier to read.
async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  return await response.json();
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
}
function showComments(view) {
  commentsEmpty.hidden = view !== "empty";
  commentsLoading.hidden = view !== "loading";
  commentsError.hidden = view !== "error";
  commentsContent.hidden = view !== "content";
}
function renderPosts() {
  postsList.innerHTML = "";
  posts.forEach((post, index) => {
    const card = document.createElement("article");
    card.className = `post${post.id === selectedPostId ? " active" : ""}`;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.innerHTML = `<span class="num">${String(index+1).padStart(2,"0")}</span><div><h3>${escapeHTML(post.title)}</h3><p>${escapeHTML(post.body)}</p><span class="tag">Story ${index+1} · User ${post.userId}</span></div><span class="arrow">→</span>`;
    card.addEventListener("click", () => loadComments(post));
    card.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){e.preventDefault();loadComments(post);} });
    postsList.appendChild(card);
  });
  postCount.textContent = posts.length;
}
async function loadPosts() {
  postsLoading.hidden = false;
  postsError.hidden = true;
  postsList.hidden = true;
  try {
    posts = await fetchJSON(`${API}/posts`);
    renderPosts();
    postsList.hidden = false;
  } catch (error) {
    console.error("Unable to fetch posts:", error);
    postsError.hidden = false;
  } finally {
    postsLoading.hidden = true;
  }
}
async function loadComments(post) {
  selectedPostId = post.id;
  renderPosts();
  selectedTitle.textContent = post.title;
  selectedExcerpt.textContent = post.body;
  showComments("loading");
  try {
    const comments = await fetchJSON(`${API}/posts/${post.id}/comments`);
    renderComments(comments);
    showComments("content");
  } catch (error) {
    console.error("Unable to fetch comments:", error);
    showComments("error");
  }
}
function renderComments(comments) {
  commentsList.innerHTML = "";
  commentCount.textContent = comments.length;
  comments.forEach(comment => {
    const item = document.createElement("article");
    item.className = "comment";
    const initials = comment.name.split(" ").slice(0,2).map(x=>x[0]).join("");
    item.innerHTML = `<div class="comment-head"><span class="avatar">${escapeHTML(initials)}</span><div class="person"><b>${escapeHTML(comment.name)}</b><small>Community member</small></div><span class="email" title="${escapeHTML(comment.email)}">${escapeHTML(comment.email)}</span></div><p>${escapeHTML(comment.body)}</p>`;
    commentsList.appendChild(item);
  });
}
document.getElementById("retry-posts").addEventListener("click", loadPosts);
document.getElementById("retry-comments").addEventListener("click", () => {
  const post = posts.find(item => item.id === selectedPostId);
  if (post) loadComments(post);
});
loadPosts();
