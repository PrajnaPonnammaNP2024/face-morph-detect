import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="w-full p-4 shadow bg-white">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold">Face Morphing Detection</h1>

        <div className="flex gap-6">
          <Link to="/" className="hover:text-blue-500">
            Home
          </Link>
          <Link to="/how-it-works" className="hover:text-blue-500">
            How It Works
          </Link>
          <Link to="/upload" className="hover:text-blue-500">
            Upload
          </Link>
          <Link to="/history" className="hover:text-blue-500">
            History
          </Link>
          <Link to="/login" className="hover:text-blue-500">
            Login
          </Link>
          <Link to="/signup" className="hover:text-blue-500">
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
}
