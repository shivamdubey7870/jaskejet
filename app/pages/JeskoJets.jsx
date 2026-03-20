'use client'
import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFormik } from "formik";
import * as Yup from "yup";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ─── CDN IMAGES ──────────────────────────────────────────── */
const IMG = {
  winFront  : "https://cdn.prod.website-files.com/68b57ef5ef86011d9b251e8e/68d9dfe10f1c8a1d719c1e63_917d8b944f7f57b7fbe3969bf2719a2e_img_hero-front.webp",
  winOver   : "https://cdn.prod.website-files.com/68b57ef5ef86011d9b251e8e/68d9ddb4432de688d8f96eb1_img_hero-front-over.webp",
  winBack   : "https://cdn.prod.website-files.com/68b57ef5ef86011d9b251e8e/68d27a91bc0bf516a17a3f69_img_hero-back.webp",
  sky       : "https://cdn.prod.website-files.com/68b57ef5ef86011d9b251e8e/68bf31df0eb6b62331d8e35a_9557f7de34f540aa715092b1bcdbbf57_img_sky-hero.webp",
  clouds    : "https://cdn.prod.website-files.com/68b57ef5ef86011d9b251e8e/68ee74b1f45fbfb23fb6405a_clouds.webp",
  skyAbout  : "https://cdn.prod.website-files.com/68b57ef5ef86011d9b251e8e/68bf3a7535c381d724ba24f3_3d4cd5b30d8e5eb5ac2c6f3736aef35b_img_sky-about.avif",
  jet       : "https://cdn.prod.website-files.com/68b57ef5ef86011d9b251e8e/69834ca922d650666343a7a4_img_jet.webp",
  globe     : "https://cdn.prod.website-files.com/68b57ef5ef86011d9b251e8e/68b964263e6bec5732882c2d_569e84cc4860d163d99dd3d99d2396c9_Globe.webp",
  pet       : "https://cdn.prod.website-files.com/68b5ebb0b83342b0b2bbd5ee/68d9a3daa04c725a21d89d3f_img_benefits-2.webp",
  avail     : "https://cdn.prod.website-files.com/68b5ebb0b83342b0b2bbd5ee/68d9a43945c6f790cee01dd3_img_benefits-3.webp",
  onboard   : "https://cdn.prod.website-files.com/68b5ebb0b83342b0b2bbd5ee/68e923fd81c2d3933a1661f7_img_benefit-3.webp",
  efficient : "https://cdn.prod.website-files.com/68b5ebb0b83342b0b2bbd5ee/68e9240bc0c8bd03a98e8c97_img_benefit-4.webp",
};

/* ─── DATA ─────────────────────────────────────────────────── */
const SPECS = [
  ["Maximum operating range","11,263 km"],["Speed","480 knots"],
  ["Passenger capacity","Up to 12 seats (+1 cabin server)"],
  ["Endurance","14 hrs (Maximum for european based aircraft)"],
  ["Baggage capacity","5.52 m³"],["Cruising altitude","15,544 m"],
];
const CABIN = [["Cabin length","14.05 m²"],["Cabin Width","2.49 m²"],["Cabin Height","1.92 m²"]];

const ADVS = [
  { id:"pets",     title:"Pets",              img:IMG.pet,      body:"Traveling with pets on a private jet means comfort and peace of mind for both owners and their companions. Our dedicated team ensures seamless arrangements, from documentation and safety to onboard care, so that your pet enjoys the same level of attention and luxury as you do. Every detail is managed to create a stress-free and enjoyable journey for everyone on board." },
  { id:"avail",    title:"24/7 availability", img:IMG.avail,    body:"Our team is available around the clock to handle any request, no matter the time zone or urgency. From last-minute flight arrangements to personalized services, we provide seamless support whenever you need it. With us, assistance is never more than a call away." },
  { id:"onboard",  title:"Onboard services",  img:IMG.onboard,  body:"Every flight is tailored with a range of personalized onboard services designed to elevate your journey. From fine dining and curated entertainment to attentive crew and seamless connectivity, every detail is arranged to ensure maximum comfort and enjoyment in the air." },
  { id:"efficient",title:"Efficient",          img:IMG.efficient,body:"Efficiency is at the core of every flight we operate. From optimized routes and streamlined procedures to quick boarding and smooth ground handling, we make sure your time is always used wisely. The result is a seamless journey that gets you where you need to be, faster and without compromise." },
];

const CITIES = ["Zurich","Mykonos","Mexico City","Geneva","Cape Town","Seoul","Singapore","Lagos","Marrakech","Miami","Abu Dhabi","Doha","Shanghai","Melbourne","Berlin","Los Angeles","Bangkok","Nice","Paris","Sydney","Dubai","London","Hong Kong","Tokyo","Milan","Toronto","New York","São Paulo","Riyadh","Cairo","Tel Aviv"];

const ABOUT_CARDS = [
  { t:"Direct Access to Private Travel",  b:"Fly beyond boundaries with Jesko Jets. Our global operations ensure seamless, personalized travel experiences — from the first call to landing. Every journey is tailored to your comfort, privacy, and schedule." },
  { t:"Your Freedom to Enjoy Life",        b:"We value your time above all. Jesko Jets gives you the freedom to live, work, and relax wherever life takes you — without compromise." },
  { t:"Precision and Excellence",          b:"Each detail of your flight — from route planning to in-flight service — reflects our dedication to perfection. Our crew and fleet meet the highest global standards, ensuring reliability in every mission." },
  { t:"Global Reach, Personal Touch",      b:"With access to destinations in over 150 countries, Jesko Jets brings the world closer to you. Our experts manage every aspect of your flight, guaranteeing a smooth and effortless journey." },
];

/* ══════════════════════════════════════════════════════════
   MOCK API
   Resolves after ~1.8 s; randomly fails 15 % of the time
   so error-handling paths are exercised during development.
══════════════════════════════════════════════════════════ */
const mockBookingApi = async (payload) => {
  await new Promise((r) => setTimeout(r, 1800));
  if (Math.random() < 0.15) {
    throw new Error("Service temporarily unavailable. Please try again.");
  }
  return {
    success: true,
    bookingRef: `JJ-${Date.now().toString(36).toUpperCase()}`,
    message: "Your flight request has been received.",
  };
};

/* ══════════════════════════════════════════════════════════
   CUSTOM HOOK  –  useBookFlight
   Owns all API state: idle | loading | success | error
══════════════════════════════════════════════════════════ */
function useBookFlight() {
  const [status,     setStatus]     = useState("idle");
  const [bookingRef, setBookingRef] = useState(null);
  const [error,      setError]      = useState(null);

  const submit = useCallback(async (values) => {
    setStatus("loading");
    setError(null);
    setBookingRef(null);
    try {
      const result = await mockBookingApi(values);
      setBookingRef(result.bookingRef);
      setStatus("success");
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setStatus("error");
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setBookingRef(null);
  }, []);

  return { submit, status, bookingRef, error, reset };
}

/* ══════════════════════════════════════════════════════════
   YUP VALIDATION SCHEMA
══════════════════════════════════════════════════════════ */
const bookingSchema = Yup.object({
  name: Yup.string()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name is too long")
    .required("Full name is required"),
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
  phone: Yup.string()
    .matches(/^\+?[\d\s\-().]{7,20}$/, "Enter a valid phone number")
    .required("Phone number is required"),
  from: Yup.string()
    .min(2, "Departure city is required")
    .required("Departure is required"),
  to: Yup.string()
    .min(2, "Destination is required")
    .required("Destination is required"),
  date: Yup.date()
    .min(new Date(), "Date must be in the future")
    .required("Travel date is required"),
  passengers: Yup.number()
    .min(1, "At least 1 passenger")
    .max(13, "Maximum 13 passengers")
    .required("Number of passengers is required"),
  notes: Yup.string().max(400, "Notes must be under 400 characters"),
  privacy: Yup.boolean()
    .oneOf([true], "You must accept the Privacy Policy"),
});

/* ─── HELPERS ──────────────────────────────────────────────── */
function useDubaiTime() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const tick = () =>
      setT(new Date().toLocaleTimeString("en-US", {
        timeZone: "Asia/Dubai", hour: "2-digit", minute: "2-digit", hour12: false,
      }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

/* ─── GLOBAL CSS ───────────────────────────────────────────── */
const CSS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,200;9..40,300;9..40,400;9..40,500&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html{overflow-x:hidden;font-size:16px}
    body{font-family:'DM Sans',sans-serif;background:#0a0a0a;overflow-x:hidden;color:#fff}
    ::-webkit-scrollbar{width:2px;background:#111}
    ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18)}
    a{text-decoration:none;color:inherit}
    button{font-family:inherit;cursor:pointer;border:none;background:none}
    input,textarea,select{font-family:inherit;outline:none;border:none}
    img{display:block}
    @keyframes jj-spin{ to{ transform:rotate(360deg) } }
  `}</style>
);

/* ══════════════════════════════════════════════════════════
   LOADER
══════════════════════════════════════════════════════════ */
function Loader({ onDone }) {
  const elOverlay = useRef();
  const elWin     = useRef();
  const elSky     = useRef();
  const elLabel   = useRef();

  useEffect(() => {
    const tl = gsap.timeline({ onComplete: onDone });
    tl
      .set(elOverlay.current, { opacity: 1 })
      .fromTo(elWin.current,   { scale: .35, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: "power3.out" })
      .fromTo(elLabel.current, { opacity: 0, y: 6 },       { opacity: 1, y: 0, duration: .7 }, "-=.2")
      .to({}, { duration: .5 })
      .to(elSky.current,       { opacity: 1, duration: .9, ease: "power2.inOut" })
      .to(elLabel.current,     { opacity: 0, duration: .35 }, "-=.7")
      .to({}, { duration: .25 })
      .to(elOverlay.current,   { opacity: 0, duration: .85, ease: "power2.inOut" });
    return () => tl.kill();
  }, [onDone]);

  return (
    <div ref={elOverlay} style={{ position: "fixed", inset: 0, zIndex: 9000, display: "flex", alignItems: "center", justifyContent: "center", background: "#080808" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,#1c1710 0%,#050505 78%)" }}/>
      <div ref={elWin} style={{
        position: "relative", width: "clamp(260px,38vw,430px)", aspectRatio: ".78",
        borderRadius: "50% 50% 46% 46%/54% 54% 46% 46%", overflow: "hidden",
        background: "#111", border: "2px solid rgba(255,255,255,.08)",
        boxShadow: "0 0 80px rgba(210,185,140,.1)",
      }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%,#262320 0%,#0d0c0b 100%)" }}/>
        <img ref={elSky} src={IMG.sky} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0 }}/>
        <div style={{ position: "absolute", inset: "9px", borderRadius: "50% 50% 46% 46%/54% 54% 46% 46%", border: "1px solid rgba(255,255,255,.1)", pointerEvents: "none" }}/>
        <div ref={elLabel} style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", textAlign: "center", opacity: 0, pointerEvents: "none" }}>
          <div style={{ fontSize: 10, letterSpacing: ".5em", color: "rgba(255,255,255,.38)", marginBottom: 8, textTransform: "uppercase" }}>JESKO JETS</div>
          <div style={{ fontSize: "clamp(14px,1.6vw,20px)", fontWeight: 300, color: "rgba(255,255,255,.72)", lineHeight: 1.45, letterSpacing: ".12em" }}>
            Private jet charter<br/>worldwide
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   NAVBAR
   FIX: replaced broken template literal href strings with
   proper backtick interpolation
══════════════════════════════════════════════════════════ */
function Navbar({ onBook }) {
  const [solid, setSolid] = useState(false);
  const [mob,   setMob]   = useState(false);
  const ref = useRef();

  useEffect(() => {
    gsap.to(ref.current, { opacity: 1, duration: .8, delay: 3.1 });
    const fn = () => setSolid(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = ["About", "Our Fleet", "Advantages", "Global"];
  const base  = { fontSize: 13, color: "rgba(255,255,255,.55)", letterSpacing: ".03em", transition: "color .2s" };

  return (
    <>
      <nav ref={ref} style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 500, height: 72,
        display: "flex", alignItems: "center",
        padding: "0 clamp(20px,5vw,56px)", opacity: 0,
        background: solid ? "rgba(8,8,8,.84)" : "transparent",
        backdropFilter: solid ? "blur(16px)" : "none",
        borderBottom: solid ? "1px solid rgba(255,255,255,.06)" : "none",
        transition: "background .4s,backdrop-filter .4s,border-color .4s",
      }}>
        <div style={{ display: "flex", gap: 28 }} className="jj-nav-left">
          {links.map(l => (
            <a key={l}
               href={`#${l.toLowerCase().replace(/ /g, "-")}`}
               style={base}
               onMouseEnter={e => e.target.style.color = "#fff"}
               onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.55)"}>{l}</a>
          ))}
        </div>
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", fontSize: 15, fontWeight: 300, letterSpacing: ".28em" }}>
          Jesko Jets
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 28 }} className="jj-nav-right">
          <a href="tel:+971544325050"         style={base} onMouseEnter={e => e.target.style.color = "#fff"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.55)"}>+971 54 432 5050</a>
          <a href="mailto:info@jeskojets.com" style={base} onMouseEnter={e => e.target.style.color = "#fff"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.55)"}>info@jeskojets.com</a>
        </div>
        <button onClick={() => setMob(v => !v)} className="jj-burger"
          style={{ display: "none", flexDirection: "column", gap: 5, marginLeft: "auto", padding: 4 }}>
          {[0, 1, 2].map(i => (
            <motion.span key={i} style={{ display: "block", width: 22, height: 1, background: "#fff" }}
              animate={mob ? (i === 0 ? { rotate: 45, y: 6 } : i === 1 ? { opacity: 0 } : { rotate: -45, y: -6 }) : { rotate: 0, y: 0, opacity: 1 }}
              transition={{ duration: .28 }}/>
          ))}
        </button>
      </nav>

      <style>{`
        @media(max-width:768px){
          .jj-nav-left,.jj-nav-right{display:none!important}
          .jj-burger{display:flex!important}
        }
      `}</style>

      <AnimatePresence>
        {mob && (
          <motion.div initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }}
            style={{
              position: "fixed", top: 72, left: 0, right: 0, zIndex: 490,
              background: "rgba(5,5,5,.97)", backdropFilter: "blur(20px)",
              borderBottom: "1px solid rgba(255,255,255,.07)",
              padding: "28px 24px", display: "flex", flexDirection: "column", gap: 20,
            }}>
            {links.map(l => (
              <a key={l}
                href={`#${l.toLowerCase().replace(/ /g, "-")}`}
                onClick={() => setMob(false)}
                style={{ fontSize: 16, fontWeight: 300, color: "rgba(255,255,255,.7)", letterSpacing: ".05em" }}>{l}</a>
            ))}
            <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,.08)" }}/>
            <a href="tel:+971544325050"         style={{ fontSize: 13, color: "rgba(255,255,255,.38)" }}>+971 54 432 5050</a>
            <a href="mailto:info@jeskojets.com" style={{ fontSize: 13, color: "rgba(255,255,255,.38)" }}>info@jeskojets.com</a>
            <button onClick={() => { setMob(false); onBook(); }}
              style={{ border: "1px solid rgba(255,255,255,.2)", color: "rgba(255,255,255,.8)", padding: "12px", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase" }}>
              Book the Flight ✈
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   HERO SECTION  (scroll: window grows to fill screen)
══════════════════════════════════════════════════════════ */
function HeroSection() {
  const outer = useRef();
  const elBg  = useRef();
  const elWin = useRef();
  const elL   = useRef();
  const elR   = useRef();
  const elLbl = useRef();

  useEffect(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const finalW = Math.max(vw, vh) * 2.4;

    gsap.timeline({ delay: 3.05 })
      .fromTo(elWin.current,
        { width: finalW * .42, opacity: 0 },
        { width: "clamp(380px,44vw,520px)", opacity: 1, duration: 1.4, ease: "power3.out" })
      .fromTo([elL.current, elR.current],
        (i) => ({ x: i === 0 ? "-25%" : "25%", opacity: 0 }),
        { x: "0%", opacity: 1, duration: 1.1, ease: "power3.out", stagger: 0 }, "-=.9")
      .fromTo(elLbl.current, { opacity: 0 }, { opacity: 1, duration: .8 }, "-=.6");

    gsap.timeline({
      scrollTrigger: { trigger: outer.current, start: "top top", end: "bottom bottom", scrub: 1.0 },
    })
      .to(elWin.current,  { width: finalW, ease: "none" }, 0)
      .to(elL.current,    { x: "-45%", opacity: 0, ease: "none" }, 0)
      .to(elR.current,    { x: "45%",  opacity: 0, ease: "none" }, 0)
      .to(elLbl.current,  { opacity: 0, ease: "none" }, 0)
      .to(elBg.current,   { opacity: 0, ease: "none" }, .3);

    gsap.to(".jj-book-pill", { opacity: 1, duration: .8, delay: 3.6 });

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, []);

  const bigTxt = {
    fontSize: "clamp(50px,9.8vw,140px)", fontWeight: 200,
    lineHeight: .87, color: "#fff", letterSpacing: "-.01em",
  };

  return (
    <div ref={outer} style={{ height: "350vh", position: "relative" }}>
      <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>
        <div ref={elBg} style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at 52% 56%,#d0c1a6 0%,#b8a484 42%,#7e6953 100%)",
        }}/>

        <div ref={elWin} style={{
          position: "absolute", left: "50%", top: "50%",
          transform: "translate(-50%,-50%)",
          width: "clamp(380px,44vw,520px)", aspectRatio: ".8",
          borderRadius: "50% 50% 46% 46%/54% 54% 46% 46%",
          overflow: "hidden", opacity: 0, willChange: "width",
        }}>
          <img src={IMG.sky}      alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}/>
          <img src={IMG.clouds}   alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: .4, mixBlendMode: "screen" }}/>
          <img src={IMG.winBack}  alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}/>
          <img src={IMG.winFront} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}/>
          <img src={IMG.winOver}  alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}/>
          <div ref={elLbl} style={{
            position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)",
            fontSize: "clamp(14px,1.5vw,18px)", fontWeight: 300, letterSpacing: ".35em",
            color: "rgba(255,255,255,.78)", whiteSpace: "nowrap", pointerEvents: "none", opacity: 0,
          }}>Jesko Jets</div>
        </div>

        <div ref={elL} style={{
          position: "absolute", left: 0, top: 0, bottom: 0, zIndex: 10, opacity: 0,
          display: "flex", flexDirection: "column", justifyContent: "center",
          paddingLeft: "clamp(18px,5vw,72px)", willChange: "transform,opacity",
        }}>
          <h1 style={bigTxt}>We are<br/>movement</h1>
          <p style={{ fontSize: "clamp(12px,1.2vw,16px)", fontWeight: 300, color: "rgba(255,255,255,.62)", lineHeight: 1.55, marginTop: 20 }}>
            Your freedom to<br/>enjoy life
          </p>
          <div style={{ width: 26, height: 1, background: "rgba(255,255,255,.42)", margin: "14px 0" }}/>
          <p style={{ fontSize: "clamp(11px,.95vw,13px)", color: "rgba(255,255,255,.36)", lineHeight: 1.8, maxWidth: 255 }}>
            Every flight is designed around your comfort, time, and ambitions — so you can focus on what truly matters, while we take care of everything else.
          </p>
        </div>

        <div ref={elR} style={{
          position: "absolute", right: 0, top: 0, bottom: 0, zIndex: 10, opacity: 0,
          display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-end",
          paddingRight: "clamp(18px,5vw,72px)", willChange: "transform,opacity",
        }}>
          <h1 style={{ ...bigTxt, textAlign: "right" }}>We are<br/>distinction</h1>
          <div style={{ marginTop: 20, textAlign: "right" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end" }}>
              <span style={{ fontSize: 10, color: "rgba(255,255,255,.35)", letterSpacing: ".3em", textTransform: "uppercase" }}>Scroll down</span>
              <motion.span animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 2.2 }} style={{ color: "rgba(255,255,255,.42)", fontSize: 14 }}>↓</motion.span>
            </div>
            <span style={{ fontSize: 10, color: "rgba(255,255,255,.18)", letterSpacing: ".25em", textTransform: "uppercase" }}>To start the journey</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ABOUT SECTION
══════════════════════════════════════════════════════════ */
function AboutSection() {
  const sec      = useRef();
  const bigText  = useRef();
  const metaRow  = useRef();
  const cardsRef = useRef();

  useEffect(() => {
    gsap.fromTo(bigText.current,
      { y: 120, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: sec.current, start: "top 80%", once: true } }
    );
    gsap.fromTo(metaRow.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: .9, ease: "power3.out",
        scrollTrigger: { trigger: metaRow.current, start: "top 82%", once: true } }
    );
    gsap.fromTo(cardsRef.current.querySelectorAll(".jj-about-card"),
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: .85, stagger: .09, ease: "power3.out",
        scrollTrigger: { trigger: cardsRef.current, start: "top 78%", once: true } }
    );
  }, []);

  return (
    <section id="about" ref={sec} style={{ position: "relative", overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url(${IMG.skyAbout})`,
        backgroundSize: "cover", backgroundPosition: "center 20%",
      }}/>
      <div style={{ position: "absolute", inset: 0, background: "rgba(130,185,225,.28)" }}/>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1400, margin: "0 auto", padding: "clamp(80px,12vw,160px) clamp(20px,5vw,56px)" }}>
        <div ref={metaRow} style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap", marginBottom: 52, opacity: 0 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid rgba(255,255,255,.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="8.5" stroke="white" strokeWidth="1.2"/>
              <ellipse cx="10" cy="10" rx="4" ry="8.5" stroke="white" strokeWidth="1.2"/>
              <line x1="1.5" y1="10" x2="18.5" y2="10" stroke="white" strokeWidth="1.2"/>
              <line x1="10" y1="1.5" x2="10" y2="18.5" stroke="white" strokeWidth="1.2"/>
            </svg>
          </div>
          <svg width="42" height="22" viewBox="0 0 42 22" fill="none">
            <path d="M3 0v15c0 4-3 6-3 7M10 0v22M18 0v22M26 0v22M18 11h10" stroke="rgba(255,255,255,.8)" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,.5)", letterSpacing: ".35em", lineHeight: 1.8 }}>EST.&nbsp;&nbsp;2013</span>
          <div style={{ width: 1, height: 24, background: "rgba(255,255,255,.22)" }}/>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,.45)", letterSpacing: ".2em", textTransform: "uppercase" }}>By Evgeny Demidenko</span>
        </div>

        <div ref={bigText} style={{ opacity: 0, marginBottom: 72 }}>
          <h2 style={{ fontSize: "clamp(28px,4.5vw,60px)", fontWeight: 300, color: "#fff", lineHeight: 1.25, maxWidth: "100%" }}>
            Jesko Jets® is a private aviation operator<br/>
            with over <strong style={{ fontWeight: 400 }}>5,000 missions</strong> completed<br/>
            across <strong style={{ fontWeight: 400 }}>150+ countries</strong>. From international<br/>
            executives to global industries, our clients<br/>
            trust us to deliver on time, every time.
          </h2>
        </div>

        <div ref={cardsRef} style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))",
          gap: "1px", background: "rgba(255,255,255,.14)",
        }}>
          {ABOUT_CARDS.map((c, i) => (
            <div key={i} className="jj-about-card" style={{
              padding: "clamp(24px,4vw,44px)",
              background: "rgba(255,255,255,.10)",
              backdropFilter: "blur(6px)", opacity: 0,
            }}>
              <div style={{ width: 24, height: 1, background: "rgba(255,255,255,.55)", marginBottom: 16 }}/>
              <h3 style={{ fontSize: "clamp(16px,1.8vw,20px)", fontWeight: 300, color: "#fff", lineHeight: 1.3, marginBottom: 14 }}>
                {c.t}
              </h3>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,.57)", lineHeight: 1.75 }}>{c.b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════
   FLEET SECTION
══════════════════════════════════════════════════════════ */
function FleetSection() {
  const sec    = useRef();
  const jetRef = useRef();

  useEffect(() => {
    gsap.fromTo(jetRef.current,
      { y: 90, scale: .83 },
      { y: -90, scale: 1.18, ease: "none",
        scrollTrigger: { trigger: sec.current, start: "top bottom", end: "bottom top", scrub: 1.5 } }
    );
    gsap.fromTo(sec.current.querySelectorAll(".jj-fl"),
      { y: 44, opacity: 0 },
      { y: 0, opacity: 1, duration: .9, stagger: .08, ease: "power3.out",
        scrollTrigger: { trigger: sec.current, start: "top 72%", once: true } }
    );
  }, []);

  return (
    <section id="our-fleet" ref={sec} style={{ background: "#e9ddd0", overflow: "hidden", position: "relative" }}>
      <div className="jj-fl" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, padding: "clamp(32px,5vw,60px) clamp(20px,5vw,56px) 0", opacity: 0 }}>
        {["Fly the Legacy", "Luxury that moves with you"].map(s => (
          <span key={s} style={{ fontSize: 10, color: "rgba(42,30,20,.38)", letterSpacing: ".38em", textTransform: "uppercase" }}>{s}</span>
        ))}
      </div>

      <div style={{ position: "relative", minHeight: "clamp(220px,34vw,420px)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 clamp(12px,3.5vw,48px)", overflow: "hidden" }}>
        <div className="jj-fl" style={{ opacity: 0, flexShrink: 0 }}>
          <div style={{ fontSize: "clamp(62px,12.5vw,185px)", fontWeight: 200, lineHeight: .86, color: "rgba(42,30,20,.9)" }}>Fly in</div>
          <div style={{ fontSize: "clamp(13px,1.4vw,17px)", fontWeight: 300, color: "rgba(42,30,20,.48)", marginTop: 14, lineHeight: 1.5 }}>Luxury that moves<br/>with you</div>
        </div>

        <div ref={jetRef} style={{
          position: "absolute", left: "50%", top: "50%",
          transform: "translate(-50%,-50%)",
          width: "clamp(200px,28vw,400px)", zIndex: 3, pointerEvents: "none",
          filter: "drop-shadow(0 48px 64px rgba(0,0,0,.28))", willChange: "transform",
        }}>
          <img src={IMG.jet} alt="Gulfstream 650ER" style={{ width: "100%", height: "auto" }}/>
        </div>

        <div className="jj-fl" style={{ opacity: 0, flexShrink: 0 }}>
          <div style={{ fontSize: "clamp(62px,12.5vw,185px)", fontWeight: 200, lineHeight: .86, color: "rgba(42,30,20,.9)", textAlign: "right" }}>Luxury</div>
        </div>
      </div>

      <div className="jj-fl" style={{ maxWidth: 1400, margin: "0 auto", padding: "0 clamp(20px,5vw,56px) clamp(56px,8vw,100px)", opacity: 0 }}>
        <div style={{ height: 1, background: "rgba(42,30,20,.1)", margin: "clamp(16px,3vw,40px) 0" }}/>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 24, marginBottom: 36 }}>
          <div>
            <div style={{ fontSize: 10, color: "rgba(42,30,20,.3)", letterSpacing: ".4em", marginBottom: 4, textTransform: "uppercase" }}>Gulfstream</div>
            <div style={{ fontSize: "clamp(42px,6vw,72px)", fontWeight: 200, color: "rgba(42,30,20,.88)", lineHeight: 1 }}>650ER</div>
          </div>
          <div style={{ textAlign: "right", maxWidth: 400 }}>
            <div style={{ fontSize: "clamp(18px,2.5vw,28px)", fontWeight: 300, color: "rgba(42,30,20,.8)", lineHeight: 1.2, marginBottom: 16 }}>Ultra-long-range<br/>Aircraft</div>
            <div style={{ fontSize: 10, color: "rgba(42,30,20,.35)", letterSpacing: ".38em", textTransform: "uppercase", marginBottom: 10 }}>Direct Access to Private Travel</div>
            <p style={{ fontSize: 14, fontWeight: 300, color: "rgba(42,30,20,.55)", lineHeight: 1.8 }}>
              A true time-saving machine it brings Tokyo and New York an hour closer, and at 92% of the speed of sound, it can circle the globe with just a single stop.
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: "clamp(24px,5vw,64px)" }}>
          <div>
            {SPECS.map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(42,30,20,.08)" }}>
                <span style={{ fontSize: 10, color: "rgba(42,30,20,.38)", letterSpacing: ".2em", textTransform: "uppercase" }}>{l}</span>
                <span style={{ fontSize: 12, fontWeight: 400, color: "rgba(42,30,20,.78)" }}>{v}</span>
              </div>
            ))}
            <div style={{ fontSize: 10, color: "rgba(42,30,20,.32)", letterSpacing: ".4em", textTransform: "uppercase", margin: "18px 0 8px" }}>Specification</div>
            {CABIN.map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(42,30,20,.06)" }}>
                <span style={{ fontSize: 11, color: "rgba(42,30,20,.52)", textTransform: "uppercase", letterSpacing: ".1em" }}>{l}</span>
                <span style={{ fontSize: 12, fontWeight: 400, color: "rgba(42,30,20,.78)" }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
            <p style={{ fontSize: 14, fontWeight: 300, color: "rgba(42,30,20,.55)", lineHeight: 1.8 }}>
              Featuring wings designed to minimize anything that could disrupt its natural aerodynamic balance, and powered by high-thrust Rolls-Royce BR725 AI-12 engines, the Gulfstream G650 is engineered for exceptional range and top-end speed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════
   ADVANTAGES SECTION
══════════════════════════════════════════════════════════ */
function AdvantagesSection() {
  const sec    = useRef();
  const [active, setActive] = useState("pets");
  const time = useDubaiTime();
  const cur  = ADVS.find(a => a.id === active);

  useEffect(() => {
    gsap.fromTo(sec.current.querySelectorAll(".jj-adv"),
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: .9, stagger: .07, ease: "power3.out",
        scrollTrigger: { trigger: sec.current, start: "top 72%", once: true } }
    );
  }, []);

  return (
    <section id="advantages" ref={sec} style={{ background: "#f2ece3" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "clamp(56px,9vw,112px) clamp(20px,5vw,56px)" }}>
        <div className="jj-adv" style={{ opacity: 0, marginBottom: 40 }}>
          <span style={{ fontSize: 10, color: "rgba(42,30,20,.3)", letterSpacing: ".5em", textTransform: "uppercase" }}>A Better Way to Fly</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 24 }} className="jj-adv-grid">
          <style>{`
            @media(min-width:769px){ .jj-adv-grid{ grid-template-columns: 1fr 1fr !important; gap: clamp(24px,5vw,64px) !important; } }
          `}</style>

          <div>
            {ADVS.map((item) => (
              <div key={item.id} className="jj-adv"
                style={{ borderTop: "1px solid rgba(42,30,20,.1)", cursor: "pointer", opacity: 0 }}
                onClick={() => setActive(item.id)}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 0" }}>
                  <h3 style={{
                    fontSize: "clamp(20px,2.5vw,28px)", fontWeight: 300,
                    color: active === item.id ? "rgba(42,30,20,.92)" : "rgba(42,30,20,.38)",
                    transition: "color .3s",
                  }}>{item.title}</h3>
                  <motion.span animate={{ rotate: active === item.id ? 45 : 0 }} transition={{ duration: .35 }}
                    style={{ fontSize: 26, color: "rgba(42,30,20,.35)", marginLeft: 12, flexShrink: 0, lineHeight: 1 }}>+</motion.span>
                </div>
                <AnimatePresence initial={false}>
                  {active === item.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: .42, ease: [.16, 1, .3, 1] }}
                      style={{ overflow: "hidden" }}>
                      <p style={{ fontSize: 14, color: "rgba(42,30,20,.54)", lineHeight: 1.78, paddingBottom: 22 }}>{item.body}</p>
                      <div className="jj-mob-img" style={{ aspectRatio: "16/9", overflow: "hidden", marginBottom: 20 }}>
                        <motion.img src={item.img} alt={item.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          initial={{ scale: 1.07 }} animate={{ scale: 1 }} transition={{ duration: .7 }}/>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <div className="jj-desk-img jj-adv" style={{ position: "relative", overflow: "hidden", aspectRatio: "4/3", opacity: 0 }}>
            <AnimatePresence mode="wait">
              <motion.img key={active} src={cur.img} alt={cur.title}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: .97 }} transition={{ duration: .55, ease: [.16, 1, .3, 1] }}/>
            </AnimatePresence>
          </div>
        </div>

        <style>{`
          .jj-mob-img{ display:block; }
          .jj-desk-img{ display:none!important; }
          @media(min-width:769px){ .jj-mob-img{ display:none!important; } .jj-desk-img{ display:block!important; } }
        `}</style>

        <div className="jj-adv" style={{ marginTop: "clamp(40px,7vw,80px)", opacity: 0 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", borderTop: "1px solid rgba(42,30,20,.1)", borderBottom: "1px solid rgba(42,30,20,.1)" }}>
            {[["Countries Supported", "174"], ["Based In", "Dubai, UAE"], ["Local Time", time]].map(([l, v], i) => (
              <div key={i} style={{ padding: "clamp(16px,4vw,36px) clamp(8px,2vw,24px)", textAlign: "center", borderLeft: i > 0 ? "1px solid rgba(42,30,20,.1)" : "none" }}>
                <div style={{ fontSize: "clamp(22px,4vw,42px)", fontWeight: 200, color: "rgba(42,30,20,.82)" }}>{v}</div>
                <div style={{ fontSize: 10, color: "rgba(42,30,20,.3)", letterSpacing: ".3em", textTransform: "uppercase", marginTop: 6 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════
   GLOBAL SECTION
══════════════════════════════════════════════════════════ */
function GlobalSection() {
  const sec      = useRef();
  const globeRef = useRef();
  const bgWord   = useRef();
  const [ci, setCi] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setCi(i => (i + 1) % CITIES.length), 1100);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    gsap.fromTo(globeRef.current,
      { scale: .65, opacity: 0 },
      { scale: 1, opacity: 1, ease: "none",
        scrollTrigger: { trigger: sec.current, start: "top bottom", end: "60% center", scrub: 1.8 } }
    );
    gsap.fromTo(bgWord.current,
      { y: 80 }, { y: -80, ease: "none",
        scrollTrigger: { trigger: sec.current, start: "top bottom", end: "bottom top", scrub: 2 } }
    );
    gsap.fromTo(sec.current.querySelectorAll(".jj-gl"),
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: .9, stagger: .1, ease: "power3.out",
        scrollTrigger: { trigger: sec.current, start: "top 65%", once: true } }
    );
  }, []);

  const visible = Array.from({ length: 7 }, (_, i) => CITIES[(ci + i) % CITIES.length]);

  return (
    <section id="global" ref={sec} style={{ background: "#080808", position: "relative", overflow: "hidden" }}>
      <div ref={bgWord} style={{
        position: "absolute", top: 0, left: 0, right: 0, overflow: "hidden",
        display: "flex", justifyContent: "center",
        paddingTop: "clamp(20px,5vw,60px)", pointerEvents: "none", zIndex: 0,
      }}>
        <span style={{
          fontSize: "clamp(90px,19vw,265px)", fontWeight: 200,
          color: "rgba(255,255,255,.034)", letterSpacing: "-.02em", whiteSpace: "nowrap",
        }}>Global</span>
      </div>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1400, margin: "0 auto", padding: "clamp(80px,12vw,160px) clamp(20px,5vw,56px) 0" }}>

        <div className="jj-gl" style={{ opacity: 0, display: "flex", alignItems: "flex-start", gap: "clamp(24px,4vw,64px)", marginBottom: "clamp(60px,10vw,120px)", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0, paddingTop: 6 }}>
            <span style={{ fontSize: "clamp(22px,3vw,36px)", fontWeight: 300, color: "#fff", whiteSpace: "nowrap" }}>Fly anywhere</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: "clamp(32px,4vw,60px)", height: 1, background: "rgba(255,255,255,.35)" }}/>
              <span style={{ fontSize: "clamp(18px,2.5vw,28px)", color: "rgba(255,255,255,.7)" }}>✈</span>
            </div>
          </div>

          <div style={{ overflow: "hidden", height: "clamp(140px,20vw,220px)", position: "relative" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 40, background: "linear-gradient(to bottom,#080808,transparent)", zIndex: 2, pointerEvents: "none" }}/>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 40, background: "linear-gradient(to top,#080808,transparent)", zIndex: 2, pointerEvents: "none" }}/>
            <motion.div animate={{ y: 0 }} style={{ display: "flex", flexDirection: "column" }}>
              {visible.map((city, i) => {
                const isActive = i === 2;
                return (
                  <motion.div
                    key={`${city}-${i}`}
                    initial={{ opacity: isActive ? 0 : 0.15 }}
                    animate={{ opacity: isActive ? 1 : i === 1 || i === 3 ? 0.35 : 0.15 }}
                    transition={{ duration: 0.3 }}
                    style={{ fontSize: "clamp(20px,2.8vw,36px)", fontWeight: 300, color: "#fff", lineHeight: 1.35, paddingBottom: 4, whiteSpace: "nowrap" }}
                  >{city}</motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: "clamp(28px,5vw,56px)", alignItems: "center", marginBottom: "clamp(56px,9vw,100px)" }}>
          <div className="jj-gl" style={{ opacity: 0 }}>
            <h2 style={{ fontSize: "clamp(24px,3.2vw,44px)", fontWeight: 200, color: "#fff", lineHeight: 1.25, marginBottom: 20 }}>
              Fly anywhere with<br/>total comfort<br/>and control
            </h2>
            <div style={{ width: 28, height: 1, background: "rgba(255,255,255,.25)", marginBottom: 20 }}/>
            <a href="mailto:info@jeskojets.com" style={{ display: "block", fontSize: 14, color: "rgba(255,255,255,.45)", marginBottom: 6 }}>info@jeskojets.com</a>
            <a href="tel:+971544325050"         style={{ display: "block", fontSize: 14, color: "rgba(255,255,255,.45)", marginBottom: 24 }}>+971 54 432 5050</a>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,.25)", letterSpacing: ".4em", textTransform: "uppercase" }}>For Inquiries</div>
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <div ref={globeRef} style={{ width: "clamp(220px,32vw,380px)", aspectRatio: "1", opacity: 0, willChange: "transform,opacity" }}>
              <img src={IMG.globe} alt="globe" style={{ width: "100%", height: "100%", objectFit: "contain" }}/>
            </div>
          </div>

          <div className="jj-gl" style={{ opacity: 0 }}>
            <div style={{ fontSize: "clamp(52px,8vw,92px)", fontWeight: 200, color: "#fff", lineHeight: 1, marginBottom: 8 }}>5K+</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,.28)", letterSpacing: ".35em", textTransform: "uppercase", marginBottom: 24 }}>Flights successfully arranged</div>
            <div style={{ height: 1, background: "rgba(255,255,255,.08)", marginBottom: 20 }}/>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,.38)", lineHeight: 1.75 }}>
              Each journey reflects years of expertise, precision, and trust. From last-minute charters to intercontinental business routes — Jesko Jets ensures safety, discretion, and excellence in every flight.
            </p>
          </div>
        </div>

        <div className="jj-gl" style={{
          overflow: "hidden", marginBottom: 0, opacity: 0,
          maskImage: "linear-gradient(90deg,transparent,black 6%,black 94%,transparent)",
          WebkitMaskImage: "linear-gradient(90deg,transparent,black 6%,black 94%,transparent)",
        }}>
          <motion.div style={{ display: "flex", gap: 28, whiteSpace: "nowrap" }}
            animate={{ x: ["0%", "-50%"] }} transition={{ duration: 44, repeat: Infinity, ease: "linear" }}>
            {[...CITIES, ...CITIES].map((c, i) => (
              <span key={i} style={{ fontSize: 12, color: "rgba(255,255,255,.18)", letterSpacing: ".22em", textTransform: "uppercase", flexShrink: 0 }}>
                {c}<span style={{ color: "rgba(255,255,255,.07)", margin: "0 14px" }}>·</span>
              </span>
            ))}
          </motion.div>
        </div>
      </div>

      <ContactFormStrip/>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "22px clamp(20px,5vw,56px)", borderTop: "1px solid rgba(255,255,255,.06)", display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "center" }}>
        {["©2026 JESKO JETS. ALL RIGHTS RESERVED", "PRIVACY POLICY", "MADE BY THE FIRST THE LAST"].map(s => (
          <span key={s} style={{ fontSize: 11, color: "rgba(255,255,255,.18)", letterSpacing: ".2em" }}>{s}</span>
        ))}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════
   CONTACT FORM STRIP  (footer contact card)
══════════════════════════════════════════════════════════ */
function ContactFormStrip() {
  const [v, setV] = useState({ name: "", email: "", phone: "", arriving: "" });
  const [sent, setSent] = useState(false);
  const F = [
    { k: "name",     l: "NAME",     p: "Type..." },
    { k: "email",    l: "EMAIL",    p: "Email..." },
    { k: "phone",    l: "PHONE",    p: "Phone..." },
    { k: "arriving", l: "ARRIVING", p: "City, Country..." },
  ];

  return (
    <div style={{ maxWidth: 1400, margin: "48px auto 0", padding: "0 clamp(20px,5vw,56px)" }}>
      <div style={{ background: "rgba(255,255,255,.97)", borderRadius: 4, padding: "clamp(28px,5vw,52px)" }}>
        {!sent ? (
          <>
            <h3 style={{ fontSize: "clamp(28px,4vw,44px)", fontWeight: 200, color: "#111", marginBottom: 36 }}>Contact</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,180px),1fr))", gap: "clamp(16px,2vw,28px)", marginBottom: 24 }}>
              {F.map(f => (
                <div key={f.k}>
                  <div style={{ fontSize: 9, letterSpacing: ".42em", color: "rgba(17,17,17,.38)", marginBottom: 8, textTransform: "uppercase" }}>{f.l}</div>
                  <input type="text" placeholder={f.p} value={v[f.k]} onChange={e => setV({ ...v, [f.k]: e.target.value })}
                    style={{ width: "100%", fontSize: 14, color: "#111", paddingBottom: 10, borderBottom: "1px solid rgba(17,17,17,.14)", background: "transparent" }}/>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <input type="checkbox" style={{ accentColor: "#111", width: 12, height: 12 }}/>
                <span style={{ fontSize: 9, color: "rgba(17,17,17,.35)", letterSpacing: ".2em", textTransform: "uppercase" }}>
                  By submitting, you agree to our <span style={{ textDecoration: "underline" }}>Privacy Policy</span>
                </span>
              </label>
              <button onClick={() => setSent(true)}
                style={{ width: 44, height: 44, borderRadius: "50%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, transition: "transform .2s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
                onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
                <span style={{ color: "#fff" }}>✈</span>
              </button>
            </div>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>✈</div>
            <h3 style={{ fontSize: 28, fontWeight: 200, color: "#111", marginBottom: 8 }}>Request sent. Thank you!</h3>
            <p style={{ fontSize: 14, color: "rgba(17,17,17,.42)" }}>Our team will get back to you shortly.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   FORM FIELD WRAPPER  –  label + animated error/hint
══════════════════════════════════════════════════════════ */
function FormField({ label, error, touched, children, hint }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 9, letterSpacing: ".42em", color: "rgba(17,17,17,.4)", textTransform: "uppercase", fontWeight: 400 }}>
        {label}
      </label>
      {children}
      <AnimatePresence mode="wait">
        {touched && error ? (
          <motion.span key="err"
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            transition={{ duration: .2 }}
            style={{ fontSize: 11, color: "#c0392b", letterSpacing: ".02em" }}
          >{error}</motion.span>
        ) : hint ? (
          <span key="hint" style={{ fontSize: 11, color: "rgba(17,17,17,.28)" }}>{hint}</span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ── Reusable input border style factory ── */
const inputBorder = (hasError) => ({
  width: "100%", fontSize: 14, color: "#111", paddingBottom: 10,
  background: "transparent", border: "none",
  borderBottom: `1px solid ${hasError ? "#c0392b" : "rgba(17,17,17,.15)"}`,
  outline: "none", transition: "border-color .2s", fontFamily: "inherit",
});

/* ── Step progress dots ── */
function StepDots({ current, total }) {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      {Array.from({ length: total }).map((_, i) => (
        <motion.div key={i}
          animate={{ width: i === current ? 18 : 6, background: i === current ? "#111" : "rgba(17,17,17,.2)" }}
          transition={{ duration: .3 }}
          style={{ height: 4, borderRadius: 999 }}
        />
      ))}
    </div>
  );
}

/* ── Animated spinner ── */
function Spinner() {
  return (
    <span style={{
      display: "inline-block", width: 12, height: 12,
      border: "1.5px solid rgba(255,255,255,.3)", borderTopColor: "#fff",
      borderRadius: "50%", animation: "jj-spin .7s linear infinite",
    }}/>
  );
}

/* ══════════════════════════════════════════════════════════
   BOOK MODAL  –  3-step Formik form + mock API integration

   STEP 0  Personal   name · email · phone
   STEP 1  Flight     from · to · date · passengers
   STEP 2  Details    notes · privacy · summary card
   POST    Loading spinner · error banner · success screen
══════════════════════════════════════════════════════════ */
function BookModal({ open, onClose }) {
  const [step, setStep] = useState(0);
  const { submit, status, bookingRef, error, reset } = useBookFlight();

  /* Close + full reset */
  const close = useCallback(() => {
    setStep(0);
    reset();
    onClose();
  }, [reset, onClose]);

  /* Formik setup */
  const formik = useFormik({
    initialValues: {
      name: "", email: "", phone: "",
      from: "", to: "", date: "", passengers: 1,
      notes: "", privacy: false,
    },
    validationSchema: bookingSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await submit(values);
    },
  });

  /* Fields belonging to each step */
  const STEP_FIELDS = [
    ["name", "email", "phone"],
    ["from", "to", "date", "passengers"],
    ["notes", "privacy"],
  ];

  /* Validate only current step's fields before advancing */
  const validateStep = async () => {
    const fields = STEP_FIELDS[step];
    const errors = await formik.validateForm();
    fields.forEach(f => formik.setFieldTouched(f, true, false));
    return fields.every(f => !errors[f]);
  };

  const handleNext = async () => {
    const valid = await validateStep();
    if (valid) setStep(s => Math.min(s + 1, 2));
  };

  const handleBack = () => setStep(s => Math.max(s - 1, 0));

  /* Reset internals when modal closes */
  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => { setStep(0); formik.resetForm(); reset(); }, 400);
      return () => clearTimeout(t);
    }
  }, [open]);

  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError   = status === "error";

  /* Shorthand: spread common field props */
  const fi = (name) => ({
    name,
    value:    formik.values[name],
    onChange: formik.handleChange,
    onBlur:   formik.handleBlur,
    style:    inputBorder(formik.touched[name] && formik.errors[name]),
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={close}
          style={{ position: "fixed", inset: 0, zIndex: 800, display: "flex", alignItems: "flex-end", justifyContent: "center" }}
        >
          {/* Backdrop */}
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.78)", backdropFilter: "blur(10px)" }}/>

          {/* Bottom sheet */}
          <motion.div
            initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
            transition={{ duration: .5, ease: [.16, 1, .3, 1] }}
            onClick={e => e.stopPropagation()}
            style={{
              position: "relative", width: "100%", maxWidth: 520,
              background: "#fff", borderRadius: "16px 16px 0 0",
              maxHeight: "92dvh", overflowY: "auto",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {/* Drag handle */}
            <div style={{ display: "flex", justifyContent: "center", paddingTop: 14, paddingBottom: 4 }}>
              <div style={{ width: 36, height: 4, borderRadius: 999, background: "rgba(17,17,17,.12)" }}/>
            </div>

            <AnimatePresence mode="wait">

              {/* ══ SUCCESS SCREEN ══ */}
              {isSuccess ? (
                <motion.div key="success"
                  initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  style={{ padding: "40px 36px 52px", textAlign: "center" }}
                >
                  <motion.div
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: .1 }}
                    style={{
                      width: 64, height: 64, borderRadius: "50%",
                      background: "#111", color: "#fff",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 28, margin: "0 auto 24px",
                    }}
                  >✈</motion.div>

                  <h3 style={{ fontSize: 26, fontWeight: 200, color: "#111", marginBottom: 8 }}>Request Confirmed</h3>
                  <p style={{ fontSize: 14, color: "rgba(17,17,17,.45)", marginBottom: 20, lineHeight: 1.7 }}>
                    Your booking request has been received.<br/>Our team will contact you shortly.
                  </p>

                  {/* Booking reference pill */}
                  <div style={{ display: "inline-block", border: "1px solid rgba(17,17,17,.12)", padding: "10px 20px", borderRadius: 4, marginBottom: 32 }}>
                    <div style={{ fontSize: 9, letterSpacing: ".4em", color: "rgba(17,17,17,.3)", textTransform: "uppercase", marginBottom: 4 }}>Booking Reference</div>
                    <div style={{ fontSize: 18, fontWeight: 400, color: "#111", letterSpacing: ".1em" }}>{bookingRef}</div>
                  </div>
                  <br/>

                  <button onClick={close}
                    style={{ padding: "12px 36px", border: "1px solid rgba(17,17,17,.15)", fontSize: 11, letterSpacing: ".22em", textTransform: "uppercase", color: "#111", background: "none", cursor: "pointer", borderRadius: 2, transition: "all .2s", fontFamily: "inherit" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#111"; e.currentTarget.style.color = "#fff"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#111"; }}
                  >Close</button>
                </motion.div>

              ) : (

                /* ══ FORM SCREEN ══ */
                <motion.div key="form"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ padding: "8px 36px 44px" }}
                >
                  {/* Header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, paddingTop: 8 }}>
                    <div>
                      <div style={{ fontSize: 9, letterSpacing: ".45em", color: "rgba(17,17,17,.3)", marginBottom: 4, textTransform: "uppercase" }}>Gulfstream 650ER</div>
                      <h3 style={{ fontSize: 26, fontWeight: 200, color: "#111" }}>Book the Flight</h3>
                    </div>
                    <button onClick={close} style={{ fontSize: 12, color: "rgba(17,17,17,.35)", letterSpacing: ".1em", cursor: "pointer", background: "none", border: "none", fontFamily: "inherit", paddingTop: 4 }}>
                      Close ✕
                    </button>
                  </div>

                  {/* Step indicator */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                    <StepDots current={step} total={3}/>
                    <span style={{ fontSize: 10, color: "rgba(17,17,17,.3)", letterSpacing: ".3em", textTransform: "uppercase" }}>
                      {["Personal", "Flight", "Details"][step]}
                    </span>
                  </div>

                  {/* API error banner */}
                  <AnimatePresence>
                    {isError && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                        style={{ overflow: "hidden", marginBottom: 20, padding: "12px 16px", background: "rgba(192,57,43,.07)", border: "1px solid rgba(192,57,43,.25)", borderRadius: 4 }}
                      >
                        <span style={{ fontSize: 13, color: "#c0392b", lineHeight: 1.5 }}>⚠ {error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={formik.handleSubmit} noValidate>
                    <AnimatePresence mode="wait">

                      {/* ── STEP 0: Personal Info ── */}
                      {step === 0 && (
                        <motion.div key="step0"
                          initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }}
                          transition={{ duration: .32 }}
                          style={{ display: "flex", flexDirection: "column", gap: 20 }}
                        >
                          <FormField label="Full Name" error={formik.errors.name} touched={formik.touched.name}>
                            <input type="text" placeholder="John Doe" {...fi("name")}/>
                          </FormField>
                          <FormField label="Email Address" error={formik.errors.email} touched={formik.touched.email}>
                            <input type="email" placeholder="john@example.com" {...fi("email")}/>
                          </FormField>
                          <FormField label="Phone Number" error={formik.errors.phone} touched={formik.touched.phone} hint="Include country code, e.g. +971 54 432 5050">
                            <input type="tel" placeholder="+1 000 000 0000" {...fi("phone")}/>
                          </FormField>
                        </motion.div>
                      )}

                      {/* ── STEP 1: Flight Info ── */}
                      {step === 1 && (
                        <motion.div key="step1"
                          initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }}
                          transition={{ duration: .32 }}
                          style={{ display: "flex", flexDirection: "column", gap: 20 }}
                        >
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                            <FormField label="From" error={formik.errors.from} touched={formik.touched.from}>
                              <input type="text" placeholder="Dubai, UAE" {...fi("from")}/>
                            </FormField>
                            <FormField label="To" error={formik.errors.to} touched={formik.touched.to}>
                              <input type="text" placeholder="Paris, France" {...fi("to")}/>
                            </FormField>
                          </div>

                          <FormField label="Departure Date" error={formik.errors.date} touched={formik.touched.date}>
                            <input type="date"
                              {...fi("date")}
                              min={new Date().toISOString().split("T")[0]}
                              style={{ ...inputBorder(formik.touched.date && formik.errors.date), colorScheme: "light" }}
                            />
                          </FormField>

                          <FormField label="Passengers" error={formik.errors.passengers} touched={formik.touched.passengers} hint="Max 13 including cabin server">
                            <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 8, borderBottom: `1px solid ${formik.touched.passengers && formik.errors.passengers ? "#c0392b" : "rgba(17,17,17,.15)"}` }}>
                              <button type="button"
                                onClick={() => formik.setFieldValue("passengers", Math.max(1, formik.values.passengers - 1))}
                                style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid rgba(17,17,17,.15)", background: "none", cursor: "pointer", fontSize: 18, color: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "inherit", lineHeight: 1, flexShrink: 0 }}
                              >−</button>
                              <span style={{ fontSize: 20, fontWeight: 200, color: "#111", minWidth: 24, textAlign: "center" }}>
                                {formik.values.passengers}
                              </span>
                              <button type="button"
                                onClick={() => formik.setFieldValue("passengers", Math.min(13, formik.values.passengers + 1))}
                                style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid rgba(17,17,17,.15)", background: "none", cursor: "pointer", fontSize: 18, color: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "inherit", lineHeight: 1, flexShrink: 0 }}
                              >+</button>
                              <span style={{ fontSize: 12, color: "rgba(17,17,17,.35)" }}>
                                {formik.values.passengers === 1 ? "passenger" : "passengers"}
                              </span>
                            </div>
                          </FormField>
                        </motion.div>
                      )}

                      {/* ── STEP 2: Notes + Privacy + Review ── */}
                      {step === 2 && (
                        <motion.div key="step2"
                          initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }}
                          transition={{ duration: .32 }}
                          style={{ display: "flex", flexDirection: "column", gap: 20 }}
                        >
                          {/* Booking summary card */}
                          <div style={{ padding: "14px 18px", background: "rgba(17,17,17,.03)", border: "1px solid rgba(17,17,17,.08)", borderRadius: 4 }}>
                            <div style={{ fontSize: 9, letterSpacing: ".38em", color: "rgba(17,17,17,.3)", marginBottom: 10, textTransform: "uppercase" }}>Review</div>
                            {[
                              ["Route",      `${formik.values.from} → ${formik.values.to}`],
                              ["Date",       formik.values.date || "—"],
                              ["Passengers", formik.values.passengers],
                              ["Name",       formik.values.name],
                            ].map(([l, v]) => (
                              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(17,17,17,.05)", fontSize: 13 }}>
                                <span style={{ color: "rgba(17,17,17,.38)" }}>{l}</span>
                                <span style={{ color: "#111", fontWeight: 400 }}>{v}</span>
                              </div>
                            ))}
                          </div>

                          <FormField label="Special Requests / Notes" error={formik.errors.notes} touched={formik.touched.notes} hint="Dietary requirements, pet travel, ground transport, etc.">
                            <textarea
                              name="notes"
                              placeholder="Any special requirements..."
                              value={formik.values.notes}
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              rows={3}
                              style={{
                                resize: "none", fontFamily: "inherit", fontSize: 14, color: "#111",
                                border: `1px solid ${formik.touched.notes && formik.errors.notes ? "#c0392b" : "rgba(17,17,17,.15)"}`,
                                borderRadius: 4, padding: 12, outline: "none",
                                background: "transparent", width: "100%", transition: "border-color .2s",
                              }}
                            />
                            <div style={{ textAlign: "right", fontSize: 10, color: formik.values.notes.length > 380 ? "#c0392b" : "rgba(17,17,17,.25)" }}>
                              {formik.values.notes.length}/400
                            </div>
                          </FormField>

                          {/* Privacy checkbox */}
                          <div>
                            <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
                              <div
                                onClick={() => { formik.setFieldValue("privacy", !formik.values.privacy); formik.setFieldTouched("privacy", true); }}
                                style={{
                                  width: 16, height: 16, borderRadius: 2, marginTop: 1, flexShrink: 0, cursor: "pointer",
                                  border: `1.5px solid ${formik.touched.privacy && formik.errors.privacy ? "#c0392b" : "rgba(17,17,17,.2)"}`,
                                  background: formik.values.privacy ? "#111" : "transparent",
                                  display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s",
                                }}
                              >
                                {formik.values.privacy && (
                                  <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                                    <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                )}
                              </div>
                              <span style={{ fontSize: 11, color: "rgba(17,17,17,.48)", letterSpacing: ".02em", lineHeight: 1.6 }}>
                                By submitting, you agree to our{" "}
                                <span style={{ textDecoration: "underline", color: "rgba(17,17,17,.7)" }}>Privacy Policy</span>{" "}
                                and consent to being contacted by our team.
                              </span>
                            </label>
                            <AnimatePresence>
                              {formik.touched.privacy && formik.errors.privacy && (
                                <motion.span
                                  initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                  style={{ display: "block", fontSize: 11, color: "#c0392b", marginTop: 4 }}
                                >{formik.errors.privacy}</motion.span>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      )}

                    </AnimatePresence>

                    {/* ── Navigation buttons ── */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 32, gap: 12 }}>
                      {step > 0 ? (
                        <button type="button" onClick={handleBack}
                          style={{ padding: "12px 20px", fontSize: 11, letterSpacing: ".2em", textTransform: "uppercase", color: "rgba(17,17,17,.5)", background: "none", border: "1px solid rgba(17,17,17,.12)", cursor: "pointer", borderRadius: 2, fontFamily: "inherit", transition: "border-color .2s" }}
                          onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(17,17,17,.4)"}
                          onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(17,17,17,.12)"}
                        >← Back</button>
                      ) : <div/>}

                      {step < 2 ? (
                        <button type="button" onClick={handleNext}
                          style={{ padding: "13px 32px", fontSize: 11, letterSpacing: ".22em", textTransform: "uppercase", background: "#111", color: "#fff", border: "none", cursor: "pointer", borderRadius: 2, fontFamily: "inherit", transition: "opacity .2s" }}
                          onMouseEnter={e => e.currentTarget.style.opacity = ".82"}
                          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                        >Continue →</button>
                      ) : (
                        <button type="submit"
                          disabled={isLoading || formik.isSubmitting}
                          style={{
                            padding: "13px 32px", fontSize: 11, letterSpacing: ".22em", textTransform: "uppercase",
                            background: isLoading ? "rgba(17,17,17,.5)" : "#111",
                            color: "#fff", border: "none",
                            cursor: isLoading ? "not-allowed" : "pointer",
                            borderRadius: 2, fontFamily: "inherit",
                            display: "flex", alignItems: "center", gap: 10, transition: "all .25s",
                          }}
                          onMouseEnter={e => !isLoading && (e.currentTarget.style.opacity = ".82")}
                          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                        >
                          {isLoading ? <><Spinner/> Sending…</> : isError ? "Retry ✈" : "Submit ✈"}
                        </button>
                      )}
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ══════════════════════════════════════════════════════════
   ROOT
══════════════════════════════════════════════════════════ */
export default function JeskoJets() {
  const [loaded,   setLoaded]   = useState(false);
  const [bookOpen, setBookOpen] = useState(false);

  const handleDone = useCallback(() => {
    setLoaded(true);
    setTimeout(() => gsap.to(".jj-book-pill", { opacity: 1, duration: .8 }), 500);
  }, []);

  return (
    <>
      <CSS/>

      <AnimatePresence>
        {!loaded && <Loader onDone={handleDone}/>}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0 }} animate={loaded ? { opacity: 1 } : {}} transition={{ duration: .5 }}>
        <Navbar onBook={() => setBookOpen(true)}/>
        <HeroSection/>
        <AboutSection/>
        <FleetSection/>
        <AdvantagesSection/>
        <GlobalSection/>
      </motion.div>

      {/* Fixed "Book the Flight" pill */}
      <button className="jj-book-pill" onClick={() => setBookOpen(true)} style={{
        position: "fixed", bottom: 26, left: "50%", transform: "translateX(-50%)",
        zIndex: 400, display: "flex", alignItems: "center", gap: 10,
        padding: "13px 26px", borderRadius: 999,
        background: "rgba(255,255,255,.95)", color: "#0a0a0a",
        fontSize: 13, fontWeight: 400, letterSpacing: ".04em",
        boxShadow: "0 8px 32px rgba(0,0,0,.3)",
        transition: "transform .2s, box-shadow .2s",
        whiteSpace: "nowrap", opacity: 0, border: "none", cursor: "pointer",
      }}
        onMouseEnter={e => { e.currentTarget.style.transform = "translateX(-50%) scale(1.04)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,.4)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "translateX(-50%) scale(1)";   e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,.3)"; }}
      >
        Book the Flight <span style={{ fontSize: 16 }}>✈</span>
      </button>

      <BookModal open={bookOpen} onClose={() => setBookOpen(false)}/>
    </>
  );
}