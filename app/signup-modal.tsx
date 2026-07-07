"use client";

import { useEffect, useState } from "react";

export function SignupModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem("esp_modal_dismissed")) {
      return;
    }

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem("esp_modal_dismissed", "true");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSubmitting(true);
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 backdrop-blur-sm"
        style={{ backgroundColor: "rgba(36, 51, 60, 0.2)" }}
        onClick={handleClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="modal-editorial animate-modal-in w-full max-w-lg"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="modal-editorial-header">
            <button
              onClick={handleClose}
              className="modal-editorial-close"
              aria-label="Close"
            >
              ✕
            </button>
            <h2 className="modal-editorial-title">
              🌿 Well With Woods Newsletter 🌿
            </h2>
          </div>

          {/* Divider */}
          <div className="h-px bg-gray-200" />

          {/* Content area */}
          <div className="modal-editorial-body">
            <p className="modal-editorial-question">
              Want movement, breathwork, and rewilding tips, resources, plus musings delivered directly to your inbox?
            </p>

            {/* Form */}
            <form action="/api/signup" method="post" onSubmit={handleSubmit} className="modal-editorial-form">
              {/* First Name */}
              <div className="modal-editorial-field">
                <input
                  id="modal-firstName"
                  name="firstName"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="given-name"
                  className="modal-editorial-input"
                  placeholder="FIRST NAME *"
                />
              </div>

              {/* Last Name */}
              <div className="modal-editorial-field">
                <input
                  id="modal-lastName"
                  name="lastName"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="family-name"
                  className="modal-editorial-input"
                  placeholder="LAST NAME *"
                />
              </div>

              {/* Email */}
              <div className="modal-editorial-field">
                <input
                  id="modal-email"
                  name="email"
                  type="email"
                  required
                  maxLength={200}
                  autoComplete="email"
                  className="modal-editorial-input"
                  placeholder="EMAIL ADDRESS *"
                  disabled={isSubmitting}
                />
              </div>

              {/* Honeypot */}
              <div className="hp" aria-hidden="true">
                <input
                  id="modal-company_website"
                  name="company_website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {/* Buttons */}
              <div className="modal-editorial-actions">
                <button
                  type="button"
                  onClick={handleClose}
                  className="modal-editorial-btn-secondary"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="modal-editorial-btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Joining..." : "Sure!"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
