import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SignupForm from "../../components/Auth/SignupForm";
import LoginForm from "../../components/Auth/LoginForm";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import { ShieldCheck, Leaf, Sparkles, Star } from "lucide-react";

const FEATURES = [
  { icon: ShieldCheck, label: "NABL Certified Safety" },
  { icon: Leaf, label: "100% Organic Cotton" },
  { icon: Sparkles, label: "Rash-Free Comfort" },
];

const TESTIMONIALS = [
  { name: "Ananya R.", text: "Finally a brand I trust completely!" },
  { name: "Meera S.", text: "Softest pads I've ever used. No more rashes." },
];

const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(location.pathname === "/login");
  const [isFlipping, setIsFlipping] = useState(false);

  // Sync state with URL without triggering re-render if it matches
  useEffect(() => {
    if (location.pathname === "/login" && !isLogin) {
      triggerFlip(true);
    } else if (location.pathname === "/signup" && isLogin) {
      triggerFlip(false);
    }
  }, [location.pathname]);

  const triggerFlip = (toLogin) => {
    setIsFlipping(true);
    setTimeout(() => {
      setIsLogin(toLogin);
      // Navigate to update URL quietly
      navigate(toLogin ? "/login" : "/signup", { replace: true });
      setIsFlipping(false);
    }, 300); // Wait for half the flip duration
  };

  const handleSwitchToLogin = () => triggerFlip(true);
  const handleSwitchToSignup = () => triggerFlip(false);
  const handleSignupSuccess = () => triggerFlip(true); // Flip to login after successful OTP

  return (
    <div className="min-h-screen flex flex-col bg-cream font-sans">
      <Header />

      <main className="flex-1 relative overflow-hidden flex items-center justify-center px-6 py-14" style={{ perspective: "1000px" }}>

        {/* ── Blobs ── */}
        <div className="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-violet-200/30 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-[560px] h-[560px] rounded-full bg-pink-200/30 blur-[100px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-16 items-center">

          {/* ════ LEFT: Branding ════ */}
          <div className="hidden lg:flex flex-col">
            <div className="inline-flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-full px-4 py-1.5 mb-6 w-fit">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              <span className="text-[10.5px] font-bold text-brand-600 tracking-widest uppercase">
                100% Organic Cotton · Rash-Free Period Care
              </span>
            </div>

            <h1 className="text-[42px] font-display font-medium text-ink leading-[1.1] mb-4">
              {isLogin ? "Welcome Back to" : "Welcome to"}{" "}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                Care N Safe
              </span>
            </h1>

            <p className="text-[14.5px] text-ink-soft leading-relaxed mb-7 max-w-[440px]">
              Experience absolute peace of mind with India's first 10-in-1 uterus
              protection technology — crafted with breathable hot-air cotton and
              soothing aloe vera.
            </p>

            <div className="flex flex-wrap gap-2.5 mb-8">
              {FEATURES.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 bg-white border border-line rounded-full px-4 py-2 text-[12px] font-semibold text-iris-700 shadow-sm">
                  <Icon size={14} className="text-brand-600" />
                  {label}
                </div>
              ))}
            </div>

            <div className="relative rounded-2xl overflow-hidden border-[3px] border-white shadow-[0_20px_60px_rgba(36,21,37,0.15)] mb-6 max-w-[480px]">
              <img src="/product.webp" alt="Care N Safe Organic Sanitary Pads" className="w-full h-[210px] object-cover block" />
              <div className="absolute bottom-3 left-3">
                <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-md text-[11.5px] font-bold text-ink">
                  <Star size={12} fill="#fbbf24" color="#fbbf24" />
                  4.9 · 25 Lakh+ Happy Women
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 max-w-[440px]">
              {TESTIMONIALS.map(({ name, text }) => (
                <div key={name} className="flex items-start gap-3 bg-white border border-line rounded-2xl px-4 py-3 shadow-sm">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-iris-700 to-brand-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {name[0]}
                  </div>
                  <div>
                    <p className="text-[12.5px] text-ink-soft italic mb-0.5">"{text}"</p>
                    <p className="text-[11px] font-bold text-brand-600">— {name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ════ RIGHT: Form Container with Flip Animation ════ */}
          <div className="relative w-full max-w-[420px] mx-auto h-[600px] lg:h-auto perspective-[1000px]">
            <div
              className="w-full transition-transform duration-500"
              style={{
                transformStyle: 'preserve-3d',
                transform: isFlipping ? 'rotateY(90deg)' : 'rotateY(0deg)'
              }}
            >
              {isLogin ? (
                <LoginForm onSwitchToSignup={handleSwitchToSignup} />
              ) : (
                <SignupForm onSwitchToLogin={handleSwitchToLogin} onSignupSuccess={handleSignupSuccess} />
              )}
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AuthPage;
