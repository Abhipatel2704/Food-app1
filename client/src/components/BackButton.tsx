import { useNavigate, useLocation } from "react-router-dom";

const BackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show on home page
  if (location.pathname === "/") return null;

  return (
    <div className="w-full flex justify-start mt-6 mb-2 px-4">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-orange-400 to-orange-600 text-white rounded-full shadow-lg hover:scale-105 transition-transform font-semibold"
        style={{ minWidth: 110 }}
      >
        <span className="text-xl font-bold" style={{lineHeight: 1}}>⟵</span>
        Back
      </button>
    </div>
  );
};

export default BackButton; 