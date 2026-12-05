
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import api from "../api";
import "./Home.css";

const FEATURES = [
  {
    icon: "🧑‍🏫",
    title: "Verified Tutors",
    text: "Find qualified and admin-approved tutors.",
    link: "/tutors",
    color: "purple",
  },
  {
    icon: "📝",
    title: "Post Tuition",
    text: "Guardians can create and manage tuition posts.",
    link: "/dashboard",
    color: "orange",
  },
  {
    icon: "🔎",
    title: "Find Tuitions",
    text: "Search tuition opportunities by subject and area.",
    link: "/tuitions",
    color: "blue",
  },
  {
    icon: "⭐",
    title: "Reviews & Ratings",
    text: "Read and share tutor experiences.",
    link: "/tutors",
    color: "pink",
  },
];

export default function Home() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const role = user?.role?.toUpperCase();

  useEffect(() => {
    let active = true;

    setProfile(null);

    if (!user || !["GUARDIAN", "TUTOR"].includes(role)) {
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);

    api.get("/profile/")
      .then((response) => {
        if (active) setProfile(response.data);
      })
      .catch(() => {
        if (active) setProfile(null);
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, role]);

  const displayName =
    profile?.name ||
    user?.first_name ||
    user?.username ||
    "User";

  const shortcuts =
    role === "ADMIN"
      ? [
          {
            icon: "🛡️",
            title: "Admin Dashboard",
            text: "Manage users, tutors and tuition posts.",
            link: "/admin",
            color: "purple",
          },
          {
            icon: "👥",
            title: "Manage Users",
            text: "View and manage registered accounts.",
            link: "/admin",
            color: "blue",
          },
          {
            icon: "✅",
            title: "Verify Tutors",
            text: "Review and approve tutor profiles.",
            link: "/admin",
            color: "green",
          },
          {
            icon: "📋",
            title: "Tuition Moderation",
            text: "Approve or remove tuition posts.",
            link: "/admin",
            color: "orange",
          },
        ]
      : role === "GUARDIAN"
      ? [
          {
            icon: "➕",
            title: "Create Tuition Post",
            text: "Publish a tuition opportunity for tutors.",
            link: "/dashboard",
            color: "purple",
          },
          {
            icon: "📚",
            title: "My Tuition Posts",
            text: "Manage your tuition advertisements.",
            link: "/dashboard",
            color: "blue",
          },
          {
            icon: "⭐",
            title: "Hired Tutors & Reviews",
            text: "Review tutors you have hired.",
            link: "/dashboard",
            color: "orange",
          },
          {
            icon: "👤",
            title: "My Profile",
            text: "View and update your personal information.",
            link: "/dashboard",
            color: "pink",
          },
        ]
      : role === "TUTOR"
      ? [
          {
            icon: "👤",
            title: "My Profile",
            text: "View and update your tutor information.",
            link: "/dashboard",
            color: "purple",
          },
          {
            icon: "📩",
            title: "My Applications",
            text: "Track your tuition application status.",
            link: "/dashboard",
            color: "blue",
          },
          {
            icon: "🔎",
            title: "Browse Tuitions",
            text: "Find tuition opportunities that suit you.",
            link: "/tuitions",
            color: "orange",
          },
          {
            icon: "🧑‍🏫",
            title: "Find Tutors",
            text: "Explore tutor profiles on the platform.",
            link: "/tutors",
            color: "pink",
          },
        ]
      : FEATURES;

  return (
    <div className="home-page">
      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="home-hero-circle home-circle-one" />
        <div className="home-hero-circle home-circle-two" />

        <div className="home-container home-hero-content">
          <div className="home-hero-left">
            <span className="home-welcome-label">
              ✨ WELCOME TO TUITION FINDER
            </span>

            <h1>
              Find the Right Tutor.
              <br />
              <span>Build a Brighter Future.</span>
            </h1>

            <p className="home-hero-description">
              Connecting guardians and tutors through a smarter,
              easier and more organized tuition platform.
            </p>

            <div className="home-hero-buttons">
              <Link className="home-btn home-btn-primary" to="/tuitions">
                Browse Tuitions <span>→</span>
              </Link>

              <Link className="home-btn home-btn-outline" to="/tutors">
                Find Tutors
              </Link>
            </div>

            {!user && (
              <p className="home-register-text">
                New here?{" "}
                <Link to="/register">Create a free account</Link>
              </p>
            )}

            {user && (
              <p className="home-register-text">
                Welcome back, <strong>{displayName}</strong>!
              </p>
            )}
          </div>

          {/* STICKER-STYLE VISUALS */}
          <div className="home-hero-art">
            <div className="home-sticker sticker-books">📚</div>
            <div className="home-sticker sticker-cap">🎓</div>
            <div className="home-sticker sticker-pencil">✏️</div>
            <div className="home-sticker sticker-star">⭐</div>
            <div className="home-sticker sticker-person">👩‍🎓</div>

            <div className="home-art-card">
              <div className="home-target">🎯</div>
              <h3>Learn. Teach. Grow.</h3>
              <p>Your tuition journey starts here.</p>
            </div>
          </div>
        </div>
      </section>

      {/* LOGGED-IN USER PROFILE */}
      {user && (
        <section className="home-profile-section">
          <div className="home-container">
            <div className="home-profile-card">
              <div className="home-profile-heading">
                <div className="home-profile-avatar">
                  {displayName.charAt(0).toUpperCase()}
                </div>

                <div>
                  <span className="home-section-label">MY ACCOUNT</span>
                  <h2>{displayName}</h2>
                  <p>
                    {role === "ADMIN"
                      ? "Administrator"
                      : role === "TUTOR"
                      ? "Tutor Account"
                      : "Guardian Account"}
                  </p>
                </div>

                <Link
                  className="home-profile-link"
                  to={role === "ADMIN" ? "/admin" : "/dashboard"}
                >
                  {role === "ADMIN" ? "Admin Panel →" : "My Dashboard →"}
                </Link>
              </div>

              {role === "ADMIN" ? (
                <div className="home-profile-details">
                  <div>
                    <span>Account Type</span>
                    <strong>Administrator</strong>
                  </div>
                  <div>
                    <span>Username</span>
                    <strong>{user.username || "Not available"}</strong>
                  </div>
                  <div>
                    <span>Email</span>
                    <strong>{user.email || "Not available"}</strong>
                  </div>
                </div>
              ) : profileLoading ? (
                <p className="home-profile-loading">Loading your profile...</p>
              ) : profile ? (
                <div className="home-profile-details">
                  <div>
                    <span>Full Name</span>
                    <strong>{profile.name || displayName}</strong>
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <strong>{profile.phone || "Not provided"}</strong>
                  </div>

                  {role === "GUARDIAN" && (
                    <>
                      <div>
                        <span>Address</span>
                        <strong>{profile.address || "Not provided"}</strong>
                      </div>
                      <div>
                        <span>Area</span>
                        <strong>{profile.area || "Not provided"}</strong>
                      </div>
                    </>
                  )}

                  {role === "TUTOR" && (
                    <>
                      <div>
                        <span>Education</span>
                        <strong>{profile.education || "Not provided"}</strong>
                      </div>
                      <div>
                        <span>Subjects</span>
                        <strong>{profile.subjects || "Not provided"}</strong>
                      </div>
                      <div>
                        <span>Experience</span>
                        <strong>{profile.experience || "Not provided"}</strong>
                      </div>
                      <div>
                        <span>Area</span>
                        <strong>{profile.area || "Not provided"}</strong>
                      </div>
                      <div>
                        <span>Expected Salary</span>
                        <strong>
                          {profile.expected_salary
                            ? `৳${profile.expected_salary}`
                            : "Not provided"}
                        </strong>
                      </div>
                      <div>
                        <span>Verification</span>
                        <strong>{profile.verification || "Pending"}</strong>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <p className="home-profile-loading">
                  Profile information is not available right now.
                  <Link to="/dashboard"> Open your dashboard</Link>
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FEATURE SECTION */}
      <section className="home-features-section">
        <div className="home-container">
          <div className="home-section-heading">
            <span className="home-section-label">
              {user ? "YOUR QUICK ACCESS" : "EXPLORE OUR PLATFORM"}
            </span>

            <h2>
              {user ? "Explore Your Features" : "Everything You Need"}
            </h2>

            <p>
              {user
                ? "Quickly access the tools available for your account."
                : "Explore the tools that make tuition management easier."}
            </p>
          </div>

          <div className="home-feature-grid">
            {shortcuts.map((item) => (
              <Link
                to={item.link}
                className={`home-feature-card feature-${item.color}`}
                key={item.title}
              >
                <div className="home-feature-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <span className="home-feature-arrow">Explore →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      {!user && (
        <section className="home-how-section">
          <div className="home-container">
            <div className="home-section-heading">
              <span className="home-section-label">SIMPLE PROCESS</span>
              <h2>How Tuition Finder Works</h2>
              <p>Getting started is easy for everyone.</p>
            </div>

            <div className="home-steps-grid">
              <div className="home-step-card">
                <span>01</span>
                <div>📝</div>
                <h3>Create an Account</h3>
                <p>Register as a Guardian or Tutor.</p>
              </div>

              <div className="home-step-card">
                <span>02</span>
                <div>🔎</div>
                <h3>Find Your Match</h3>
                <p>Explore tuition posts and tutor profiles.</p>
              </div>

              <div className="home-step-card">
                <span>03</span>
                <div>🎉</div>
                <h3>Start Learning</h3>
                <p>Connect and begin your tuition journey.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BOTTOM CTA */}
      {!user && (
        <section className="home-cta-section">
          <div className="home-container">
            <h2>Ready to Start Your Tuition Journey?</h2>
            <p>Join Tuition Finder and connect with the right people.</p>
            <Link to="/register" className="home-btn home-btn-primary">
              Get Started Today →
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
