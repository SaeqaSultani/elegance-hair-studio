import { Link } from "react-router";

type Props = {
  title: string;
  description: string;
};

function RoutePlaceholder({ title, description }: Props) {
  return (
    <main className="min-h-screen bg-cream text-dark flex items-center justify-center px-6">
      <div className="max-w-lg text-center">
        <p className="text-gold uppercase tracking-[0.3em] text-xs mb-5">
          Elegance Hair Studio
        </p>

        <h1 className="font-display text-5xl mb-5">
          {title}
        </h1>

        <p className="text-gray-500 leading-7 mb-8">
          {description}
        </p>

        <Link
          to="/"
          className="inline-block bg-dark !text-white px-8 py-4 text-sm hover:bg-gold hover:text-dark transition"
        >
          Return to Homepage
        </Link>
      </div>
    </main>
  );
}

export default RoutePlaceholder;