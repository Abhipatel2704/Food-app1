import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const next = params.get("next") || "/";
    const t = setTimeout(() => navigate(next), 2000);
    return () => clearTimeout(t);
  }, [navigate, location.search]);

  return (
    <div className="min-h-screen gradient-warm flex items-center justify-center px-4">
      <AnimatePresence>
        <motion.div
          className="text-center card-food p-10 shadow-lg"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.4 }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="mx-auto mb-4"
          >
            <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto" />
          </motion.div>

          <motion.h2
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl font-bold text-foreground mb-2"
          >
            Order Placed Successfully!
          </motion.h2>

          <motion.p
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground"
          >
            Redirecting to home in a moment...
          </motion.p>

          {/* Subtle progress bar */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.6, ease: "easeInOut", delay: 0.2 }}
            className="h-1 bg-green-500 rounded-full mt-6"
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default OrderSuccess;
