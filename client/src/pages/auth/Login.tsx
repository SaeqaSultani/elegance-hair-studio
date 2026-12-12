
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

import heroImage from "../../assets/hero-elegance.jpg";
import { useAuth } from "../../context/AuthContext";

import "./Login.css";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address."),

  password: z
    .string()
    .min(1, "Password is required."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function Login() {
  const navigate = useNavigate();

  const { login, isAuthenticated, isLoading } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Redirect users who are already authenticated.
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  // Submit login form.
  const onSubmit = async (values: LoginFormValues) => {
    setServerError("");

    try {
      await login({
        email: values.email.trim(),
        password: values.password,
      });
      navigate("/dashboard", { replace: true });

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        if (status === 401) {
          setServerError(
            "The email address or password is incorrect."
          );
        } else if (!error.response) {
          setServerError(
            "Unable to connect to the server. Please try again."
          );
        } else {
          setServerError(
            "Something went wrong. Please try again later."
          );
        }
      } else {
        setServerError(
          "An unexpected error occurred. Please try again."
        );
      }
    }
  };

  return (
    <main className="login-page">

      {/* Left Visual Panel */}
      <section className="login-visual">

        <img
          src={heroImage}
          alt="Elegance Hair Studio"
          className="login-visual-image"
        />

        <div className="login-visual-overlay" />

        <Link to="/" className="login-brand">
          <span className="login-brand-mark">E</span>

          <span className="login-brand-copy">
            <strong>ELEGANCE.</strong>
            <small>HAIR STUDIO</small>
          </span>
        </Link>

        <div className="login-visual-content">
          <p className="login-eyebrow">
            <span />
            THE ART OF BEAUTY
          </p>

          <h2>
            Beauty begins
            <br />
            with <em>Elegance.</em>
          </h2>

          <div className="login-ornament">
            <span />
            ✧
            <span />
          </div>

          <p>
            Where exceptional hair care meets
            the art of personal beauty.
          </p>
        </div>

        <div className="login-visual-footer">
          <span>THE ELEGANCE EXPERIENCE</span>
          <span>01 — ELEGANCE</span>
        </div>

      </section>

      {/* Right Login Panel */}
      <section className="login-form-side">

        <Link to="/" className="login-back">
          <ArrowLeft size={15} />
          Back to Home
        </Link>

        <div className="login-form-container">

          <div className="login-form-heading">

            <span className="login-sparkle">
              <Sparkles size={20} />
            </span>

            <p className="login-eyebrow">
              WELCOME TO ELEGANCE
            </p>

            <h1>Welcome Back</h1>

            <p className="login-description">
              Sign in to your account and continue
              your Elegance experience.
            </p>

          </div>

          <form
            className="login-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >

            {/* Email */}
            <div className="login-field">

              <label htmlFor="email">
                Email Address
              </label>

              <div
                className={`login-input-wrap ${errors.email ? "has-error" : ""
                  }`}
              >

                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  autoComplete="email"
                  {...register("email")}
                />

              </div>

              {errors.email && (
                <p className="login-field-error">
                  {errors.email.message}
                </p>
              )}

            </div>

            {/* Password */}
            <div className="login-field">

              <label htmlFor="password">
                Password
              </label>

              <div
                className={`login-input-wrap ${errors.password ? "has-error" : ""
                  }`}
              >

                <LockKeyhole size={18} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  {...register("password")}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>

              </div>

              {errors.password && (
                <p className="login-field-error">
                  {errors.password.message}
                </p>
              )}

            </div>

            {/* Server Error */}
            {serverError && (
              <div className="login-server-error" role="alert">
                {serverError}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="login-submit"
              disabled={isSubmitting || isLoading || isAuthenticated}
            >
              {isSubmitting ? (
                "SIGNING IN..."
              ) : isLoading ? (
                "CHECKING SESSION..."
              ) : (
                <>
                  SIGN IN
                  <span>→</span>
                </>
              )}
            </button>

          </form>

          {/* Registration Link */}
          <div className="login-register">
            <span>Don't have an account?</span>

            <Link to="/register">
              Create Account
            </Link>
          </div>

          <div className="login-bottom">
            <span />
            <p>BEAUTY BEGINS WITH ELEGANCE</p>
            <span />
          </div>

        </div>

      </section>

    </main>
  );
}

export default Login;
