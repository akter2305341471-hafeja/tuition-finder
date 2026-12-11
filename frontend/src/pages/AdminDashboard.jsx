
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth";
import api, { errMsg } from "../api";
import "./AdminDashboard.css";

const NAV_ITEMS = [
  { id: "overview", icon: "▦", label: "Overview" },
  { id: "users", icon: "♙", label: "User Management" },
  { id: "tutors", icon: "♧", label: "Tutor Verification" },
  { id: "posts", icon: "▤", label: "Tuition Moderation" },
];

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-BD");

function Status({ value }) {
  const status = String(value || "UNKNOWN").toUpperCase();
  const className = status.toLowerCase().replaceAll("_", "-");

  return (
    <span className={`ad-status ad-status-${className}`}>
      <span className="ad-status-dot" />
      {status}
    </span>
  );
}

function StatCard({ icon, label, value, tone, note }) {
  return (
    <div className="ad-stat-card">
      <div className={`ad-stat-icon ${tone}`}>{icon}</div>
      <div className="ad-stat-info">
        <span>{label}</span>
        <strong>{formatNumber(value)}</strong>
        {note && <small>{note}</small>}
      </div>
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="ad-empty">
      <div className="ad-empty-icon">⌕</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [activePage, setActivePage] = useState("overview");
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [posts, setPosts] = useState([]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [userStatusFilter, setUserStatusFilter] = useState("ALL");
  const [tutorFilter, setTutorFilter] = useState("PENDING");
  const [postFilter, setPostFilter] = useState("PENDING");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        api.get("/admin/dashboard/"),
        api.get("/admin/users/"),
        api.get("/admin/tutors/"),
        api.get("/admin/posts/"),
      ]);

      const [statsResult, usersResult, tutorsResult, postsResult] = results;

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value.data || {});
      }

      if (usersResult.status === "fulfilled") {
        setUsers(Array.isArray(usersResult.value.data) ? usersResult.value.data : []);
      }

      if (tutorsResult.status === "fulfilled") {
        setTutors(Array.isArray(tutorsResult.value.data) ? tutorsResult.value.data : []);
      }

      if (postsResult.status === "fulfilled") {
        setPosts(Array.isArray(postsResult.value.data) ? postsResult.value.data : []);
      }

      const failed = results.every((result) => result.status === "rejected");
      if (failed) {
        throw new Error("Could not load dashboard data. Please check the backend server.");
      }
    } catch (err) {
      setError(err.message || errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return users.filter((item) => {
      const matchesSearch =
        !keyword ||
        `${item.first_name || ""} ${item.username || ""} ${item.email || ""}`
          .toLowerCase()
          .includes(keyword);

      const matchesRole =
        roleFilter === "ALL" || item.role === roleFilter;

      const matchesStatus =
        userStatusFilter === "ALL" ||
        (userStatusFilter === "ACTIVE" && item.is_active) ||
        (userStatusFilter === "BLOCKED" && !item.is_active);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, userStatusFilter]);

  const filteredTutors = useMemo(
    () =>
      tutors.filter(
        (tutor) => !tutorFilter || tutor.verification === tutorFilter
      ),
    [tutors, tutorFilter]
  );

  const filteredPosts = useMemo(
    () =>
      posts.filter(
        (post) => !postFilter || post.approval === postFilter
      ),
    [posts, postFilter]
  );

  const changeUserStatus = async (item) => {
    const action = item.is_active ? "block" : "unblock";

    if (!window.confirm(`Are you sure you want to ${action} this account?`)) {
      return;
    }

    setBusy(`user-${item.id}`);
    setNotice("");
    setError("");

    try {
      await api.post(`/admin/users/${item.id}/toggle-block/`);
      setNotice(`User ${action}ed successfully.`);
      await loadDashboard();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy("");
    }
  };

  const verifyTutor = async (id, status) => {
    const action = status === "APPROVED" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this tutor?`)) {
      return;
    }

    setBusy(`tutor-${id}`);
    setNotice("");
    setError("");

    try {
      await api.post(`/admin/tutors/${id}/verify/`, { status });
      setNotice(`Tutor ${action}d successfully.`);
      await loadDashboard();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy("");
    }
  };

  const moderatePost = async (id, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this tuition post?`)) {
      return;
    }

    setBusy(`post-${id}`);
    setNotice("");
    setError("");

    try {
      await api.post(`/admin/posts/${id}/moderate/`, { action });
      setNotice(`Tuition post ${action}d successfully.`);
      await loadDashboard();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy("");
    }
  };

  const pageTitle = {
    overview: "Dashboard Overview",
    users: "User Management",
    tutors: "Tutor Verification",
    posts: "Tuition Moderation",
  }[activePage];

  const pageDescription = {
    overview: "Monitor your platform and manage daily activities.",
    users: "Manage registered guardians and tutors.",
    tutors: "Review tutor profiles and verify eligible tutors.",
    posts: "Review tuition advertisements before publication.",
  }[activePage];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-logo">T</div>
          <div>
            <strong>Tuition Finder</strong>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-sidebar-label">MAIN MENU</div>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => {
                setActivePage(item.id);
                setNotice("");
                setError("");
              }}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {activePage === item.id && <span className="admin-nav-active-mark" />}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-help">
            <div className="admin-help-icon">?</div>
            <strong>Need help?</strong>
            <p>Manage your platform from one place.</p>
          </div>

          <button
            className="admin-logout"
            type="button"
            onClick={logout}
          >
            <span>↪</span> Log out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <span>Tuition Finder</span>
            <span>/</span>
            <strong>Admin Panel</strong>
          </div>

          <div className="admin-top-user">
            <div className="admin-top-avatar">
              {(user?.first_name || user?.username || "A").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user?.first_name || user?.username || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <div className="admin-content">
          <section className="admin-welcome-banner">
            <div>
              <span className="admin-welcome-kicker">ADMIN CONTROL CENTER</span>
              <h1>Welcome back, {user?.first_name || "Admin"}!</h1>
              <p>
                Here's what's happening with your Tuition Finder platform today.
              </p>
            </div>
            <div className="admin-banner-art" aria-hidden="true">
              <div className="admin-art-circle">✓</div>
              <div className="admin-art-card">
                <span>Platform status</span>
                <strong><i /> All systems ready</strong>
              </div>
            </div>
          </section>

          <div className="admin-page-heading">
            <div>
              <h2>{pageTitle}</h2>
              <p>{pageDescription}</p>
            </div>

            <button
              className="admin-refresh"
              type="button"
              onClick={loadDashboard}
              disabled={loading}
            >
              ↻ {loading ? "Loading..." : "Refresh Data"}
            </button>
          </div>

          {error && <div className="admin-alert error">{error}</div>}
          {notice && <div className="admin-alert success">{notice}</div>}

          {activePage === "overview" && (
            <section className="admin-overview">
              <div className="admin-stats-grid">
                <StatCard
                  icon="♙"
                  label="Total Users"
                  value={stats.total_users}
                  tone="purple"
                  note="Registered accounts"
                />
                <StatCard
                  icon="♧"
                  label="Total Tutors"
                  value={stats.tutors}
                  tone="blue"
                  note="Tutor accounts"
                />
                <StatCard
                  icon="▤"
                  label="Tuition Posts"
                  value={stats.total_posts}
                  tone="orange"
                  note="All submitted posts"
                />
                <StatCard
                  icon="★"
                  label="Successful Matches"
                  value={stats.successful_matches}
                  tone="green"
                  note="Accepted applications"
                />
              </div>

              <div className="admin-overview-grid">
                <div className="admin-panel-card">
                  <div className="admin-panel-heading">
                    <div>
                      <h3>Platform Summary</h3>
                      <p>Current platform statistics</p>
                    </div>
                    <span className="admin-panel-heading-icon">▦</span>
                  </div>

                  <div className="admin-summary-list">
                    <div>
                      <span>Guardians</span>
                      <strong>{formatNumber(stats.guardians)}</strong>
                    </div>
                    <div>
                      <span>Tutors</span>
                      <strong>{formatNumber(stats.tutors)}</strong>
                    </div>
                    <div>
                      <span>Pending tutor verifications</span>
                      <strong className="admin-number-orange">{formatNumber(stats.pending_tutors)}</strong>
                    </div>
                    <div>
                      <span>Pending tuition posts</span>
                      <strong className="admin-number-orange">{formatNumber(stats.pending_posts)}</strong>
                    </div>
                    <div>
                      <span>Total reviews</span>
                      <strong>{formatNumber(stats.total_reviews)}</strong>
                    </div>
                  </div>
                </div>

                <div className="admin-panel-card">
                  <div className="admin-panel-heading">
                    <div>
                      <h3>Quick Actions</h3>
                      <p>Go directly to a management section</p>
                    </div>
                    <span className="admin-panel-heading-icon">⚡</span>
                  </div>

                  <div className="admin-quick-actions">
                    <button onClick={() => setActivePage("users")}>
                      <span className="quick-action-icon purple">♙</span>
                      <span><strong>Manage Users</strong><small>View and control accounts</small></span>
                      <b>→</b>
                    </button>
                    <button onClick={() => setActivePage("tutors")}>
                      <span className="quick-action-icon blue">♧</span>
                      <span><strong>Verify Tutors</strong><small>Review pending profiles</small></span>
                      <b>→</b>
                    </button>
                    <button onClick={() => setActivePage("posts")}>
                      <span className="quick-action-icon orange">▤</span>
                      <span><strong>Review Tuition Posts</strong><small>Approve or remove posts</small></span>
                      <b>→</b>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activePage === "users" && (
            <section className="admin-panel-card">
              <div className="admin-panel-heading">
                <div>
                  <h3>Registered Users</h3>
                  <p>Search accounts and manage user access.</p>
                </div>
                <span className="admin-total-pill">{filteredUsers.length} users</span>
              </div>

              <div className="admin-filter-row">
                <div className="admin-search">
                  <span>⌕</span>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, username or email..."
                  />
                </div>

                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                  <option value="ALL">All Roles</option>
                  <option value="GUARDIAN">Guardian</option>
                  <option value="TUTOR">Tutor</option>
                </select>

                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="BLOCKED">Blocked</option>
                </select>
              </div>

              {loading ? (
                <div className="admin-loading">Loading users...</div>
              ) : filteredUsers.length === 0 ? (
                <EmptyState
                  title="No users found"
                  description="Try changing your search or filters."
                />
              ) : (
                <div className="admin-table-scroll">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th>USER</th>
                        <th>USERNAME</th>
                        <th>EMAIL ADDRESS</th>
                        <th>ROLE</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="admin-user-cell">
                              <div className="admin-user-avatar">
                                {(item.first_name || item.username || "U").charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <strong>{item.first_name || "Unnamed User"}</strong>
                                <small>#{item.id}</small>
                              </div>
                            </div>
                          </td>
                          <td>{item.username}</td>
                          <td>{item.email}</td>
                          <td><span className={`admin-role-tag ${item.role?.toLowerCase()}`}>{item.role}</span></td>
                          <td><Status value={item.is_active ? "ACTIVE" : "BLOCKED"} /></td>
                          <td>
                            <button
                              className={`admin-action-btn ${item.is_active ? "danger" : "success"}`}
                              disabled={busy === `user-${item.id}`}
                              onClick={() => changeUserStatus(item)}
                            >
                              {busy === `user-${item.id}`
                                ? "Please wait..."
                                : item.is_active
                                  ? "Block"
                                  : "Unblock"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activePage === "tutors" && (
            <section className="admin-panel-card">
              <div className="admin-panel-heading">
                <div>
                  <h3>Tutor Verification</h3>
                  <p>Review tutor information before approving their profiles.</p>
                </div>
                <span className="admin-total-pill">{filteredTutors.length} tutors</span>
              </div>

              <div className="admin-status-filters">
                {["PENDING", "APPROVED", "REJECTED", ""].map((value) => (
                  <button
                    key={value || "ALL"}
                    className={tutorFilter === value ? "selected" : ""}
                    onClick={() => setTutorFilter(value)}
                  >
                    {value || "ALL"}
                    {value === "PENDING" && (
                      <span>{tutors.filter((t) => t.verification === "PENDING").length}</span>
                    )}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="admin-loading">Loading tutors...</div>
              ) : filteredTutors.length === 0 ? (
                <EmptyState
                  title="No tutors in this category"
                  description="There are no tutor profiles matching this status."
                />
              ) : (
                <div className="admin-record-list">
                  {filteredTutors.map((tutor) => (
                    <article className="admin-record-card" key={tutor.id}>
                      <div className="admin-record-avatar">
                        {(tutor.name || "T").charAt(0).toUpperCase()}
                      </div>
                      <div className="admin-record-details">
                        <div className="admin-record-title">
                          <h4>{tutor.name || "Tutor"}</h4>
                          <Status value={tutor.verification} />
                        </div>
                        <p>
                          {tutor.education || "Education not provided"}
                          {" · "}
                          {tutor.experience || "Experience not provided"}
                        </p>
                        <div className="admin-record-meta">
                          <span>Subjects: {tutor.subjects || "Not specified"}</span>
                          <span>Area: {tutor.area || "Not specified"}</span>
                          <span>Phone: {tutor.phone || "Not provided"}</span>
                          <span>Expected salary: ৳{formatNumber(tutor.expected_salary)}</span>
                        </div>
                      </div>
                      <div className="admin-record-actions">
                        {tutor.verification !== "APPROVED" && (
                          <button
                            className="admin-action-btn success"
                            disabled={busy === `tutor-${tutor.id}`}
                            onClick={() => verifyTutor(tutor.id, "APPROVED")}
                          >
                            Approve
                          </button>
                        )}
                        {tutor.verification !== "REJECTED" && (
                          <button
                            className="admin-action-btn danger"
                            disabled={busy === `tutor-${tutor.id}`}
                            onClick={() => verifyTutor(tutor.id, "REJECTED")}
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {activePage === "posts" && (
            <section className="admin-panel-card">
              <div className="admin-panel-heading">
                <div>
                  <h3>Tuition Post Moderation</h3>
                  <p>Review tuition advertisements submitted by guardians.</p>
                </div>
                <span className="admin-total-pill">{filteredPosts.length} posts</span>
              </div>

              <div className="admin-status-filters">
                {["PENDING", "APPROVED", "REMOVED", ""].map((value) => (
                  <button
                    key={value || "ALL"}
                    className={postFilter === value ? "selected" : ""}
                    onClick={() => setPostFilter(value)}
                  >
                    {value || "ALL"}
                    {value === "PENDING" && (
                      <span>{posts.filter((p) => p.approval === "PENDING").length}</span>
                    )}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="admin-loading">Loading tuition posts...</div>
              ) : filteredPosts.length === 0 ? (
                <EmptyState
                  title="No tuition posts found"
                  description="There are no posts matching this approval status."
                />
              ) : (
                <div className="admin-record-list">
                  {filteredPosts.map((post) => (
                    <article className="admin-record-card post-card" key={post.id}>
                      <div className="admin-record-avatar post-avatar">▤</div>
                      <div className="admin-record-details">
                        <div className="admin-record-title">
                          <h4>{post.title}</h4>
                          <Status value={post.approval} />
                        </div>
                        <p>
                          Posted by {post.guardian_name || "Guardian"}
                          {" · "}
                          Class {post.student_class}
                          {" · "}
                          {post.subject}
                        </p>
                        <div className="admin-record-meta">
                          <span>Area: {post.area}</span>
                          <span>Salary: ৳{formatNumber(post.salary)} / month</span>
                          <span>Days per week: {post.days_per_week}</span>
                          <span>Applications: {post.applications_count ?? 0}</span>
                        </div>
                        {post.description && (
                          <p className="admin-post-description">{post.description}</p>
                        )}
                      </div>
                      <div className="admin-record-actions">
                        {post.approval !== "APPROVED" && (
                          <button
                            className="admin-action-btn success"
                            disabled={busy === `post-${post.id}`}
                            onClick={() => moderatePost(post.id, "approve")}
                          >
                            Approve
                          </button>
                        )}
                        {post.approval !== "REMOVED" && (
                          <button
                            className="admin-action-btn danger"
                            disabled={busy === `post-${post.id}`}
                            onClick={() => moderatePost(post.id, "remove")}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          <footer className="admin-footer">
            <span>© {new Date().getFullYear()} Tuition Finder</span>
            <span>Admin Control Panel</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
