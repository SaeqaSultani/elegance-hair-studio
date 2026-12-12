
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
  UserRound,
  Phone,
  Sparkles,
} from "lucide-react";

import heroImage from "../../assets/hero-elegance.jpg";
import { useAuth } from "../../context/AuthContext";

import "./Register.css";

const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters."),

    email: z
      .string()
      .trim()
      .email("Please enter a valid email address."),

    phone: z
      .string()
      .trim()
      .max(30, "Phone number is too long.")
      .optional(),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters."),

    confirmPassword: z
      .string()
      .min(1, "Please confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

function Register() {
  const navigate = useNavigate();

  const {
    register: registerUser,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Redirect users who are already authenticated.
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  // Submit registration form.
  const onSubmit = async (values: RegisterFormValues) => {
    setServerError("");

    try {
      await registerUser({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone?.trim() || undefined,
      });

      navigate("/dashboard", { replace: true });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        if (status === 409) {
          setServerError(
            "An account with this email address already exists."
          );
        } else if (status === 400) {
          setServerError(
            "Please check your information and try again."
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
    <main className="register-page">

      {/* Left Visual Panel */}
      <section className="register-visual">

        <img
          src={heroImage}
          alt="Elegance Hair Studio"
          className="register-visual-image"
        />

        <div className="register-visual-overlay" />

        <Link to="/" className="register-brand">
          <span className="register-brand-mark">E</span>

          <span className="register-brand-copy">
            <strong>ELEGANCE.</strong>
            <small>HAIR STUDIO</small>
          </span>
        </Link>

        <div className="register-visual-content">
          <p className="register-eyebrow">
            <span />
            YOUR BEAUTY JOURNEY
          </p>

          <h2>
            Begin your
            <br />
            <em>Elegance</em> story.
          </h2>

          <div className="register-ornament">
            <span />
            ✧
            <span />
          </div>

          <p>
            Create your account and discover
            a more personal approach to beauty.
          </p>
        </div>

        <div className="register-visual-footer">
          <span>THE ELEGANCE EXPERIENCE</span>
          <span>02 — ELEGANCE</span>
        </div>

      </section>

      {/* Right Registration Panel */}
      <section className="register-form-side">

        <Link to="/" className="register-back">
          <ArrowLeft size={15} />
          Back to Home
        </Link>

        <div className="register-form-container">

          <div className="register-form-heading">

            <span className="register-sparkle">
              <Sparkles size={20} />
            </span>

            <p className="register-eyebrow">
              JOIN ELEGANCE
            </p>

            <h1>Create Account</h1>

            <p className="register-description">
              Become part of Elegance Hair Studio
              and enjoy a personalized beauty experience.
            </p>

          </div>

          <form
            className="register-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >

            {/* Full Name */}
            <div className="register-field">

              <label htmlFor="fullName">Full Name</label>

              <div className={`register-input-wrap ${
                errors.fullName ? "has-error" : ""
              }`}>
                <UserRound size={18} />

                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  {...register("fullName")}
                />
              </div>

              {errors.fullName && (
                <p className="register-field-error">
                  {errors.fullName.message}
                </p>
              )}

            </div>

            {/* Email */}
            <div className="register-field">

              <label htmlFor="email">Email Address</label>

              <div className={`register-input-wrap ${
                errors.email ? "has-error" : ""
              }`}>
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
                <p className="register-field-error">
                  {errors.email.message}
                </p>
              )}

            </div>

            {/* Phone */}
            <div className="register-field">

              <label htmlFor="phone">
                Phone Number
                <span className="optional-label">Optional</span>
              </label>

              <div className={`register-input-wrap ${
                errors.phone ? "has-error" : ""
              }`}>
                <Phone size={18} />

                <input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  autoComplete="tel"
                  {...register("phone")}
                />
              </div>

              {errors.phone && (
                <p className="register-field-error">
                  {errors.phone.message}
                </p>
              )}

            </div>

            {/* Password */}
            <div className="register-field">

              <label htmlFor="password">Password</label>

              <div className={`register-input-wrap ${
                errors.password ? "has-error" : ""
              }`}>
                <LockKeyhole size={18} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  {...register("password")}
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>
              </div>

              {errors.password && (
                <p className="register-field-error">
                  {errors.password.message}
                </p>
              )}

            </div>

            {/* Confirm Password */}
            <div className="register-field">

              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <div className={`register-input-wrap ${
                errors.confirmPassword ? "has-error" : ""
              }`}>
                <LockKeyhole size={18} />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  {...register("confirmPassword")}
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>
              </div>

              {errors.confirmPassword && (
                <p className="register-field-error">
                  {errors.confirmPassword.message}
                </p>
              )}

            </div>

            {/* Server Error */}
            {serverError && (
              <div className="register-server-error" role="alert">
                {serverError}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="register-submit"
              disabled={
                isSubmitting || isLoading || isAuthenticated
              }
            >
              {isSubmitting
                ? "CREATING ACCOUNT..."
                : isLoading
                  ? "CHECKING SESSION..."
                  : (
                    <>
                      CREATE ACCOUNT
                      <span>→</span>
                    </>
                  )}
            </button>

          </form>

          {/* Login Link */}
          <div className="register-login">
            <span>Already have an account?</span>

            <Link to="/login">Sign In</Link>
          </div>

          <div className="register-bottom">
            <span />
            <p>BEAUTY BEGINS WITH ELEGANCE</p>
            <span />
          </div>

        </div>

      </section>

    </main>
  );
}

export default Register;
