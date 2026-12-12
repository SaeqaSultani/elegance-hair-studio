
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import {
  ArrowLeft,
  UserRound,
  LockKeyhole,
  Mail,
  Phone,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Scissors,
  BriefcaseBusiness,
} from "lucide-react";

import StaffSidebar from "../../components/staff/StaffSidebar";
import { useAuth } from "../../context/AuthContext";
import { useMyStaffProfile } from "../../hooks/useMyStaffProfile";
import { useUpdateMyStaffProfile } from "../../hooks/useUpdateMyStaffProfile";

import type {
  UpdateProfilePayload,
  ChangePasswordPayload,
} from "../../types/auth";

function StaffProfile() {
  const navigate = useNavigate();

  const {
    user,
    updateProfile,
    changePassword,
    logout,
  } = useAuth();

  const {
    data: staffProfile,
    isLoading,
    isError,
    error,
  } = useMyStaffProfile();

  const updateStaffProfile = useUpdateMyStaffProfile();

  // Personal and professional information
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");

  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Populate fields when profile data is loaded
  useEffect(() => {
    if (staffProfile) {
      setFullName(staffProfile.user.fullName);
      setPhone(staffProfile.user.phone || "");
      setBio(staffProfile.bio || "");
    }
  }, [staffProfile]);

  async function handleProfileSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedBio = bio.trim();

    if (trimmedName.length < 2) {
      setProfileError("Full name must contain at least 2 characters.");
      return;
    }

    if (trimmedName.length > 100) {
      setProfileError("Full name cannot exceed 100 characters.");
      return;
    }

    if (trimmedPhone.length > 30) {
      setProfileError("Phone number cannot exceed 30 characters.");
      return;
    }

    if (trimmedBio.length > 500) {
      setProfileError("Bio cannot exceed 500 characters.");
      return;
    }

    const authPayload: UpdateProfilePayload = {
      fullName: trimmedName,
      phone: trimmedPhone,
    };

    try {
      setProfileLoading(true);

      // Update account information and AuthContext
      await updateProfile(authPayload);

      // Update professional information
      await updateStaffProfile.mutateAsync({
        bio: trimmedBio || null,
      });

      setProfileMessage(
        "Your profile has been updated successfully."
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update your profile. Please try again.";

      setProfileError(message);
    } finally {
      setProfileLoading(false);
    }
  }

  async function handlePasswordSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword.length > 128) {
      setPasswordError(
        "New password cannot exceed 128 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "New password and confirmation do not match."
      );
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from current password."
      );
      return;
    }

    const payload: ChangePasswordPayload = {
      currentPassword,
      newPassword,
    };

    try {
      setPasswordLoading(true);

      await changePassword(payload);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setPasswordMessage(
        "Password changed successfully. Please log in again."
      );

      // Refresh tokens are revoked after password change
      await logout();

      navigate("/login", { replace: true });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to change your password. Please try again.";

      setPasswordError(message);
    } finally {
      setPasswordLoading(false);
    }
  }

  const inputClass =
    "w-full border border-black/10 bg-[#FDFCFA] px-4 py-3 text-sm outline-none transition focus:border-[#C6A15B]";

  return (
    <div className="min-h-screen bg-[#F7F3ED] text-[#171717]">

      {/* Header */}
      <header className="bg-[#171717] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link to="/" className="font-display text-2xl tracking-wider">
            ELEGANCE<span className="text-[#C6A15B]">.</span>
            <span className="block text-[8px] tracking-[0.4em]">
              HAIR STUDIO
            </span>
          </Link>

          <Link
            to="/staff/dashboard"
            className="flex items-center gap-2 text-xs text-white/70 transition hover:text-[#C6A15B]"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[230px_1fr]">

        {/* Sidebar */}
        <StaffSidebar activeItem="profile" />

        {/* Main Content */}
        <main className="min-w-0">

          <section className="mb-9">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
              Staff Account Settings
            </p>

            <h1 className="mt-3 font-display text-4xl sm:text-5xl">
              My <span className="italic text-[#927342]">Profile</span>
            </h1>

            <p className="mt-4 text-sm text-gray-500">
              Manage your personal information and professional profile.
            </p>
          </section>

          {/* Loading */}
          {isLoading && (
            <div className="flex items-center justify-center border border-black/10 bg-white p-12">
              <Loader2 className="mr-3 animate-spin text-[#C6A15B]" />
              <span className="text-sm text-gray-500">
                Loading your profile...
              </span>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="flex items-start gap-2 border border-red-200 bg-red-50 p-5 text-sm text-red-600">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error instanceof Error
                ? error.message
                : "Unable to load your staff profile."}
            </div>
          )}

          {!isLoading && !isError && staffProfile && (
            <>

              {/* Profile Image */}
              <section className="mb-8 border border-black/10 bg-white p-6 sm:p-8">
                <div className="flex flex-col items-center gap-5 sm:flex-row">

                  {staffProfile.profileImage ? (
                    <img
                      src={staffProfile.profileImage}
                      alt={staffProfile.user.fullName}
                      className="h-28 w-28 rounded-full border-4 border-[#F3E8D2] object-cover"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[#F3E8D2]">
                      <UserRound size={42} className="text-[#927342]" />
                    </div>
                  )}

                  <div className="text-center sm:text-left">
                    <h2 className="font-display text-2xl">
                      {staffProfile.user.fullName}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Staff Member
                    </p>

                    <p className="mt-3 text-xs text-[#927342]">
                      {staffProfile.isActive
                        ? "Active Staff Account"
                        : "Inactive Staff Account"}
                    </p>
                  </div>

                </div>
              </section>

              {/* Personal Information */}
              <section className="mb-8 border border-black/10 bg-white p-6 sm:p-8">

                <div className="mb-7 flex items-center gap-3 border-b border-black/10 pb-5">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#F7F3ED]">
                    <UserRound className="text-[#C6A15B]" size={21} />
                  </div>

                  <div>
                    <h2 className="font-display text-2xl">
                      Personal Information
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Update your account details.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-5">

                  {/* Full Name */}
                  <div>
                    <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Full Name
                    </label>

                    <div className="relative">
                      <UserRound
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C6A15B]"
                      />

                      <input
                        type="text"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        required
                        minLength={2}
                        maxLength={100}
                        className={`${inputClass} pl-11`}
                        placeholder="Enter your full name"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C6A15B]"
                      />

                      <input
                        type="email"
                        value={user?.email || staffProfile.user.email}
                        readOnly
                        className="w-full cursor-not-allowed border border-black/10 bg-gray-100 py-3 pl-11 pr-4 text-sm text-gray-500 outline-none"
                      />
                    </div>

                    <p className="mt-2 text-[11px] text-gray-400">
                      Email address cannot be changed here.
                    </p>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Phone Number
                    </label>

                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C6A15B]"
                      />

                      <input
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        maxLength={30}
                        className={`${inputClass} pl-11`}
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>

                  {/* Professional Bio */}
                  <div>
                    <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Professional Bio
                    </label>

                    <textarea
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      maxLength={500}
                      rows={4}
                      className={`${inputClass} resize-y`}
                      placeholder="Tell customers about your experience and skills..."
                    />

                    <p className="mt-2 text-right text-[11px] text-gray-400">
                      {bio.length}/500 characters
                    </p>
                  </div>

                  {/* Messages */}
                  {profileError && (
                    <div className="flex items-start gap-2 border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                      <AlertCircle size={17} className="mt-0.5 shrink-0" />
                      {profileError}
                    </div>
                  )}

                  {profileMessage && (
                    <div className="flex items-start gap-2 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                      {profileMessage}
                    </div>
                  )}

                  <div className="flex justify-end border-t border-black/10 pt-5">
                    <button
                      type="submit"
                      disabled={profileLoading || updateStaffProfile.isPending}
                      className="flex items-center justify-center gap-2 bg-[#C6A15B] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#171717] transition hover:bg-[#171717] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {profileLoading || updateStaffProfile.isPending ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>

                </form>
              </section>

              {/* Assigned Services */}
              <section className="mb-8 border border-black/10 bg-white p-6 sm:p-8">

                <div className="mb-7 flex items-center gap-3 border-b border-black/10 pb-5">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#F7F3ED]">
                    <Scissors className="text-[#C6A15B]" size={21} />
                  </div>

                  <div>
                    <h2 className="font-display text-2xl">
                      My Services
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Services assigned to your staff account.
                    </p>
                  </div>
                </div>

                {staffProfile.staffServices.length === 0 ? (
                  <p className="py-6 text-center text-sm text-gray-500">
                    No services have been assigned to your account yet.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {staffProfile.staffServices.map((item) => (
                      <div
                        key={item.serviceId}
                        className="border border-black/10 bg-[#FDFCFA] p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <BriefcaseBusiness
                              size={17}
                              className="text-[#C6A15B]"
                            />

                            <h3 className="text-sm font-semibold">
                              {item.service.name}
                            </h3>
                          </div>

                          <span className="text-xs font-semibold text-[#927342]">
                            ${Number(item.service.price).toFixed(2)}
                          </span>
                        </div>

                        {item.service.description && (
                          <p className="mt-3 text-xs leading-5 text-gray-500">
                            {item.service.description}
                          </p>
                        )}

                        <p className="mt-4 text-[11px] text-gray-400">
                          Duration: {item.service.durationMinutes} minutes
                        </p>
                      </div>
                    ))}
                  </div>
                )}

              </section>

            </>
          )}

          {/* Change Password */}
          <section className="border border-black/10 bg-white p-6 sm:p-8">

            <div className="mb-7 flex items-center gap-3 border-b border-black/10 pb-5">
              <div className="flex h-11 w-11 items-center justify-center bg-[#F7F3ED]">
                <LockKeyhole className="text-[#C6A15B]" size={21} />
              </div>

              <div>
                <h2 className="font-display text-2xl">
                  Change Password
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Keep your account secure with a strong password.
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-5">

              {/* Current Password */}
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                  Current Password
                </label>

                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                    className={`${inputClass} pr-12`}
                    placeholder="Enter current password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#927342]"
                    aria-label="Toggle current password visibility"
                  >
                    {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                  New Password
                </label>

                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    className={`${inputClass} pr-12`}
                    placeholder="Enter new password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowNewPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#927342]"
                    aria-label="Toggle new password visibility"
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <p className="mt-2 text-[11px] text-gray-400">
                  Password must contain at least 8 characters.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                  Confirm New Password
                </label>

                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    className={`${inputClass} pr-12`}
                    placeholder="Confirm new password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#927342]"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {passwordError && (
                <div className="flex items-start gap-2 border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {passwordError}
                </div>
              )}

              {passwordMessage && (
                <div className="flex items-start gap-2 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                  {passwordMessage}
                </div>
              )}

              <div className="flex justify-end border-t border-black/10 pt-5">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="flex items-center justify-center gap-2 bg-[#171717] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#C6A15B] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {passwordLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <LockKeyhole size={16} />
                      Update Password
                    </>
                  )}
                </button>
              </div>

            </form>
          </section>

          <footer className="mt-12 border-t border-black/10 py-6 text-center text-[10px] tracking-wider text-gray-400">
            © {new Date().getFullYear()} Elegance Hair Studio
          </footer>

        </main>
      </div>
    </div>
  );
}

export default StaffProfile;
