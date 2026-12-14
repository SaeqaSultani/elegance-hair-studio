
import type { ApiState, Stylist } from "./types";
import { photo } from "./types";
import { Link } from "react-router";
import { Arrow, LoadingCards } from "./HomeShared";
import { useAuth } from "../../context/AuthContext";

export function StylistsSection({
  stylists,
  apiConfigured,
}: {
  stylists: ApiState<Stylist>;
  apiConfigured: boolean;
}) {

  const { user, status } = useAuth();

  const bookingPath =
    status === "loading" || !user
      ? "/login"
      : user.role === "ADMIN"
        ? "/admin/dashboard"
        : user.role === "STAFF"
          ? "/staff/dashboard"
          : "/book-appointment";

  const activeStylists = stylists.data.filter(
    (person) => person.isActive
  );

  const profiles = apiConfigured ? (
    stylists.loading ? (
      <LoadingCards />
    ) : stylists.error ? (
      <p className="api-message">
        Our team profiles are momentarily unavailable.
      </p>
    ) : activeStylists.length ? (
      activeStylists.map((person) => {
        const fullName = person.user.fullName;

        const serviceNames = person.staffServices
          .map((item) => item.service?.name)
          .filter((name): name is string => Boolean(name));

        return (
          <article className="stylist-card" key={person.id}>
            <div className="stylist-photo">
              <img
                src={
                  person.profileImage ||
                  photo("photo-1580489944761-15a19d654956")
                }
                alt={fullName}
                loading="lazy"
              />
            </div>

            <p className="eyebrow">Professional Hair Stylist</p>

            <h3>{fullName}</h3>

            <p>{person.bio || "Professional hair care and styling."}</p>

            {serviceNames.length > 0 && (
              <p className="stylist-services">
                Services: {serviceNames.join(", ")}
              </p>
            )}
            <Link
              className="text-link"
              to={bookingPath}
              state={
                user?.role === "CUSTOMER"
                  ? {
                    staffId: person.id,
                    staffName: fullName,
                  }
                  : undefined
              }
            >
              {status === "loading"
                ? "Loading..."
                : !user
                  ? "Login to Book"
                  : user.role === "ADMIN"
                    ? "Admin Dashboard"
                    : user.role === "STAFF"
                      ? "Staff Dashboard"
                      : `Book with ${fullName}`}
              <Arrow />
            </Link>
          </article>
        );
      })
    ) : (
      <p className="api-message">
        Our artist profiles will be here soon.
      </p>
    )
  ) : (
    <div className="team-note">
      <span className="team-note-mark">E</span>
      <p>
        Beautiful work is personal.
        <br />
        Our team is here to make it yours.
      </p>
      <a className="text-link" href="#booking">
        Meet us in the studio <Arrow />
      </a>
    </div>
  );

  return (
    <section className="stylists section-cream" id="stylists">
      <div className="section-heading">
        <div>
          <p className="eyebrow">The hands behind the art</p>
          <h2>
            Meet the artists
            <br />
            <em>behind your beauty.</em>
          </h2>
        </div>

        <p>
          Every great look begins with a conversation.
          <br />
          Meet the people who make it personal.
        </p>
      </div>

      <div className={apiConfigured ? "stylist-grid" : ""}>
        {profiles}
      </div>
    </section>
  );
}
