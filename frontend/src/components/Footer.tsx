import { Link } from "react-router-dom";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#20364A] bg-[#07111F] py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 text-sm text-[#9AABBD] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <span className="font-semibold text-[#F4F7FB]">TRUTHLENS AI</span>
          <span className="mx-2 text-[#20364A]">|</span>
          <span>AI-powered news analysis</span>
          <span className="mx-2 text-[#20364A]">|</span>
          <span>&copy; {currentYear}</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/methodology" className="hover:text-[#F4F7FB]">
            Methodology
          </Link>
          <Link to="/about" className="hover:text-[#F4F7FB]">
            Responsible Use
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#F4F7FB]"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
