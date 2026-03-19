'use client'
import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

/* ─── HELPERS ──────────────────────────────────────────────── */
function useDubaiTime() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString("en-US", { timeZone:"Asia/Dubai", hour:"2-digit", minute:"2-digit", hour12:false }));
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);
  return t;
}

/* Scroll-triggered fade-up for section content */
function useScrollFade(ref, opts = {}) {
  useEffect(() => {
    if (!ref.current) return;
    const els = opts.selector ? ref.current.querySelectorAll(opts.selector) : [ref.current];
    gsap.fromTo(els,
      { y: opts.y ?? 50, opacity: 0 },
      { y: 0, opacity: 1, duration: opts.dur ?? 0.9, stagger: opts.stagger ?? 0, ease:"power3.out",
        scrollTrigger: { trigger: ref.current, start: opts.start ?? "top 76%", once: true } }
    );
  }, []);
}

/* ─── GLOBAL CSS ───────────────────────────────────────────── */
const CSS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,200;9..40,300;9..40,400;9..40,500&display=swap');
    ,::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html{overflow-x:hidden;font-size:16px}
    body{font-family:'DM Sans',sans-serif;background:#0a0a0a;overflow-x:hidden;color:#fff}
    ::-webkit-scrollbar{width:2px;background:#111}
    ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18)}
    a{text-decoration:none;color:inherit}
    button{font-family:inherit;cursor:pointer;border:none;background:none}
    input{font-family:inherit;outline:none;border:none}
    img{display:block}
  `}</style>
);

/* ══════════════════════════════════════════════════════════
   LOADER
   Dark screen → window shape scales in → text inside → sky reveals → fade out
══════════════════════════════════════════════════════════ */
function Loader({ onDone }) {
  const elOverlay = useRef();
  const elWin     = useRef();
  const elSky     = useRef();
  const elLabel   = useRef();

  useEffect(() => {
    const tl = gsap.timeline({ onComplete: onDone });
    tl
      .set(elOverlay.current, { opacity:1 })
      .fromTo(elWin.current,   { scale:.35, opacity:0 }, { scale:1, opacity:1, duration:1.1, ease:"power3.out" })
      .fromTo(elLabel.current, { opacity:0, y:6 },       { opacity:1, y:0, duration:.7 }, "-=.2")
      .to({},{duration:.5})
      .to(elSky.current,       { opacity:1, duration:.9, ease:"power2.inOut" })
      .to(elLabel.current,     { opacity:0, duration:.35 }, "-=.7")
      .to({},{duration:.25})
      .to(elOverlay.current,   { opacity:0, duration:.85, ease:"power2.inOut" });
    return () => tl.kill();
  }, [onDone]);

  return (
    <div ref={elOverlay} style={{ position:"fixed", inset:0, zIndex:9000, display:"flex", alignItems:"center", justifyContent:"center", background:"#080808" }}>
      <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse at center,#1c1710 0%,#050505 78%)" }}/>
      {/* Window oval */}
      <div ref={elWin} style={{
        position:"relative", width:"clamp(260px,38vw,430px)", aspectRatio:".78",
        borderRadius:"50% 50% 46% 46%/54% 54% 46% 46%", overflow:"hidden",
        background:"#111", border:"2px solid rgba(255,255,255,.08)",
        boxShadow:"0 0 80px rgba(210,185,140,.1)",
      }}>
        <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse at 50% 40%,#262320 0%,#0d0c0b 100%)" }}/>
        <img ref={elSky} src={IMG.sky} alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", opacity:0 }}/>
        <div style={{ position:"absolute", inset:"9px", borderRadius:"50% 50% 46% 46%/54% 54% 46% 46%", border:"1px solid rgba(255,255,255,.1)", pointerEvents:"none" }}/>
        <div ref={elLabel} style={{ position:"absolute", left:"50%", top:"50%", transform:"translate(-50%,-50%)", textAlign:"center", opacity:0, pointerEvents:"none" }}>
          <div style={{ fontSize:10, letterSpacing:".5em", color:"rgba(255,255,255,.38)", marginBottom:8, textTransform:"uppercase" }}>JESKO JETS</div>
          <div style={{ fontSize:"clamp(14px,1.6vw,20px)", fontWeight:300, color:"rgba(255,255,255,.72)", lineHeight:1.45, letterSpacing:".12em" }}>
            Private jet charter<br/>worldwide
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════════════════ */
function Navbar({ onBook }) {
  const [solid, setSolid] = useState(false);
  const [mob,   setMob]   = useState(false);
  const ref = useRef();

  useEffect(() => {
    gsap.to(ref.current, { opacity:1, duration:.8, delay:3.1 });
    const fn = () => setSolid(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = ["About","Our Fleet","Advantages","Global"];
  const base  = { fontSize:13, color:"rgba(255,255,255,.55)", letterSpacing:".03em", transition:"color .2s" };

  return (
    <>
      <nav ref={ref} style={{
        position:"fixed", top:0, left:0, right:0, zIndex:500, height:72,
        display:"flex", alignItems:"center",
        padding:"0 clamp(20px,5vw,56px)", opacity:0,
        background: solid ? "rgba(8,8,8,.84)" : "transparent",
        backdropFilter: solid ? "blur(16px)" : "none",
        borderBottom: solid ? "1px solid rgba(255,255,255,.06)" : "none",
        transition:"background .4s,backdrop-filter .4s,border-color .4s",
      }}>
        {/* Left links */}
        <div style={{ display:"flex", gap:28 }} className="jj-nav-left">
          {links.map(l=>(
            <a key={l} href={'${l.toLowerCase().replace(/ /g,"-")}'}
               style={base}
               onMouseEnter={e=>e.target.style.color="#fff"}
               onMouseLeave={e=>e.target.style.color="rgba(255,255,255,.55)"}>{l}</a>
          ))}
        </div>
        {/* Center logo */}
        <div style={{ position:"absolute", left:"50%", transform:"translateX(-50%)", fontSize:15, fontWeight:300, letterSpacing:".28em" }}>
          Jesko Jets
        </div>
        {/* Right contact */}
        <div style={{ marginLeft:"auto", display:"flex", gap:28 }} className="jj-nav-right">
          <a href="tel:+971544325050"       style={base} onMouseEnter={e=>e.target.style.color="#fff"} onMouseLeave={e=>e.target.style.color="rgba(255,255,255,.55)"}>+971 54 432 5050</a>
          <a href="mailto:info@jeskojets.com" style={base} onMouseEnter={e=>e.target.style.color="#fff"} onMouseLeave={e=>e.target.style.color="rgba(255,255,255,.55)"}>info@jeskojets.com</a>
        </div>
        {/* Burger */}
        <button onClick={()=>setMob(v=>!v)} className="jj-burger"
          style={{ display:"none", flexDirection:"column", gap:5, marginLeft:"auto", padding:4 }}>
          {[0,1,2].map(i=>(
            <motion.span key={i} style={{ display:"block", width:22, height:1, background:"#fff" }}
              animate={mob?(i===0?{rotate:45,y:6}:i===1?{opacity:0}:{rotate:-45,y:-6}):{rotate:0,y:0,opacity:1}}
              transition={{ duration:.28 }}/>
          ))}
        </button>
      </nav>
      {/* Responsive overrides */}
      <style>
        {`
        @media(max-width:768px){
          .jj-nav-left,.jj-nav-right{display:none!important}
          .jj-burger{display:flex!important}
        }
      `}
      </style>
      {/* Mobile drawer */}
      <AnimatePresence>
        {mob && (
          <motion.div initial={{y:-8,opacity:0}} animate={{y:0,opacity:1}} exit={{y:-8,opacity:0}}
            style={{ position:"fixed", top:72, left:0, right:0, zIndex:490,
              background:"rgba(5,5,5,.97)", backdropFilter:"blur(20px)",
              borderBottom:"1px solid rgba(255,255,255,.07)",
              padding:"28px 24px", display:"flex", flexDirection:"column", gap:20 }}>
            {links.map(l=>(
              <a key={l} href={'${l.toLowerCase().replace(/ /g,"-")}} onClick={()=>setMob(false)'}
                style={{ fontSize:16, fontWeight:300, color:"rgba(255,255,255,.7)", letterSpacing:".05em" }}>{l}</a>
            ))}
            <hr style={{ border:"none", borderTop:"1px solid rgba(255,255,255,.08)" }}/>
            <a href="tel:+971544325050"       style={{ fontSize:13, color:"rgba(255,255,255,.38)" }}>+971 54 432 5050</a>
            <a href="mailto:info@jeskojets.com" style={{ fontSize:13, color:"rgba(255,255,255,.38)" }}>info@jeskojets.com</a>
            <button onClick={()=>{setMob(false);onBook();}}
              style={{ border:"1px solid rgba(255,255,255,.2)", color:"rgba(255,255,255,.8)",
                padding:"12px", fontSize:12, letterSpacing:".18em", textTransform:"uppercase" }}>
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
  const outer = useRef();  // 350vh scroll container
  const elBg  = useRef();  // warm-brown background
  const elWin = useRef();  // the oval window
  const elL   = useRef();  // left text block
  const elR   = useRef();  // right text block
  const elLbl = useRef();  // "Jesko Jets" inside window

  useEffect(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const finalW = Math.max(vw, vh) * 2.4; // big enough to cover screen with oval

    /* Entrance after loader */
    gsap.timeline({ delay:3.05 })
      .fromTo(elWin.current,
        { width: finalW * .42, opacity:0 },
        { width:"clamp(380px,44vw,520px)", opacity:1, duration:1.4, ease:"power3.out" })
      .fromTo([elL.current, elR.current],
        (i) => ({ x: i===0 ? "-25%" : "25%", opacity:0 }),
        { x:"0%", opacity:1, duration:1.1, ease:"power3.out", stagger:0 }, "-=.9")
      .fromTo(elLbl.current, { opacity:0 }, { opacity:1, duration:.8 }, "-=.6");

    /* Scroll-driven: window expands, texts fly out */
    gsap.timeline({
      scrollTrigger: { trigger:outer.current, start:"top top", end:"bottom bottom", scrub:1.0 }
    })
      .to(elWin.current,  { width:finalW, ease:"none" }, 0)
      .to(elL.current,    { x:"-45%", opacity:0, ease:"none" }, 0)
      .to(elR.current,    { x:"45%",  opacity:0, ease:"none" }, 0)
      .to(elLbl.current,  { opacity:0, ease:"none" }, 0)
      .to(elBg.current,   { opacity:0, ease:"none" }, .3);

    /* Book pill */
    gsap.to(".jj-book-pill", { opacity:1, duration:.8, delay:3.6 });

    return () => ScrollTrigger.getAll().forEach(t=>t.kill());
  }, []);

  const bigTxt = { fontSize:"clamp(50px,9.8vw,140px)", fontWeight:200, lineHeight:.87, color:"#fff", letterSpacing:"-.01em" };

  return (
    <div ref={outer} style={{ height:"350vh", position:"relative" }}>
      <div style={{ position:"sticky", top:0, height:"100vh", overflow:"hidden" }}>

        {/* Warm brown cabin wall */}
        <div ref={elBg} style={{
          position:"absolute", inset:0,
          background:"radial-gradient(ellipse at 52% 56%,#d0c1a6 0%,#b8a484 42%,#7e6953 100%)",
        }}/>

        {/* Oval window */}
        <div ref={elWin} style={{
          position:"absolute", left:"50%", top:"50%",
          transform:"translate(-50%,-50%)",
          width:"clamp(380px,44vw,520px)", aspectRatio:".8",
          borderRadius:"50% 50% 46% 46%/54% 54% 46% 46%",
          overflow:"hidden", opacity:0, willChange:"width",
        }}>
          <img src={IMG.sky}      alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }}/>
          <img src={IMG.clouds}   alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", opacity:.4, mixBlendMode:"screen" }}/>
          <img src={IMG.winBack}  alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }}/>
          <img src={IMG.winFront} alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }}/>
          <img src={IMG.winOver}  alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }}/>
          <div ref={elLbl} style={{
            position:"absolute", left:"50%", top:"50%", transform:"translate(-50%,-50%)",
            fontSize:"clamp(14px,1.5vw,18px)", fontWeight:300, letterSpacing:".35em",
            color:"rgba(255,255,255,.78)", whiteSpace:"nowrap", pointerEvents:"none", opacity:0,
          }}>Jesko Jets</div>
        </div>

        {/* LEFT — "We are movement" */}
        <div ref={elL} style={{
          position:"absolute", left:0, top:0, bottom:0, zIndex:10, opacity:0,
          display:"flex", flexDirection:"column", justifyContent:"center",
          paddingLeft:"clamp(18px,5vw,72px)", willChange:"transform,opacity",
        }}>
          <h1 style={bigTxt}>We are<br/>movement</h1>
          <p style={{ fontSize:"clamp(12px,1.2vw,16px)", fontWeight:300, color:"rgba(255,255,255,.62)", lineHeight:1.55, marginTop:20 }}>
            Your freedom to<br/>enjoy life
          </p>
          <div style={{ width:26, height:1, background:"rgba(255,255,255,.42)", margin:"14px 0" }}/>
          <p style={{ fontSize:"clamp(11px,.95vw,13px)", color:"rgba(255,255,255,.36)", lineHeight:1.8, maxWidth:255 }}>
            Every flight is designed around your comfort, time, and ambitions — so you can focus on what truly matters, while we take care of everything else.
          </p>
        </div>

        {/* RIGHT — "We are distinction" */}
        <div ref={elR} style={{
          position:"absolute", right:0, top:0, bottom:0, zIndex:10, opacity:0,
          display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"flex-end",
          paddingRight:"clamp(18px,5vw,72px)", willChange:"transform,opacity",
        }}>
          <h1 style={{ ...bigTxt, textAlign:"right" }}>We are<br/>distinction</h1>
          <div style={{ marginTop:20, textAlign:"right" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, justifyContent:"flex-end" }}>
              <span style={{ fontSize:10, color:"rgba(255,255,255,.35)", letterSpacing:".3em", textTransform:"uppercase" }}>Scroll down</span>
              <motion.span animate={{y:[0,5,0]}} transition={{repeat:Infinity,duration:2.2}} style={{ color:"rgba(255,255,255,.42)", fontSize:14 }}>↓</motion.span>
            </div>
            <span style={{ fontSize:10, color:"rgba(255,255,255,.18)", letterSpacing:".25em", textTransform:"uppercase" }}>To start the journey</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ABOUT SECTION
   Exact from video (frames about_040–055):
   - Full screen sky photo as background
   - GIANT text "Jesko Jets® is a private aviation operator..."
     scrolls up over the sky (like a newspaper headline filling viewport)
   - After text passes, 4-column feature cards appear
══════════════════════════════════════════════════════════ */
function AboutSection() {
  const sec      = useRef();
  const bigText  = useRef();
  const metaRow  = useRef();
  const cardsRef = useRef();

  useEffect(() => {
    // Big text parallax: starts below viewport, scrolls up through
    gsap.fromTo(bigText.current,
      { y:120, opacity:0 },
      { y:0, opacity:1, duration:1, ease:"power3.out",
        scrollTrigger:{ trigger:sec.current, start:"top 80%", once:true } }
    );
    gsap.fromTo(metaRow.current,
      { y:40, opacity:0 },
      { y:0, opacity:1, duration:.9, ease:"power3.out",
        scrollTrigger:{ trigger:metaRow.current, start:"top 82%", once:true } }
    );
    gsap.fromTo(cardsRef.current.querySelectorAll(".jj-about-card"),
      { y:60, opacity:0 },
      { y:0, opacity:1, duration:.85, stagger:.09, ease:"power3.out",
        scrollTrigger:{ trigger:cardsRef.current, start:"top 78%", once:true } }
    );
  }, []);

  return (
    <section id="about" ref={sec} style={{ position:"relative", overflow:"hidden" }}>
      {/* Full-screen sky photo BG */}
      <div style={{
        position:"absolute", inset:0,
        
        backgroundImage: `url(${IMG.skyAbout})`,
        backgroundSize:"cover", backgroundPosition:"center 20%",
      }}/>
      <div style={{ position:"absolute", inset:0, background:"rgba(130,185,225,.28)" }}/>

      <div style={{ position:"relative", zIndex:1, maxWidth:1400, margin:"0 auto", padding:"clamp(80px,12vw,160px) clamp(20px,5vw,56px)" }}>

        {/* Meta row: globe icon + EST 2013 + name */}
        <div ref={metaRow} style={{ display:"flex", alignItems:"center", gap:20, flexWrap:"wrap", marginBottom:52, opacity:0 }}>
          <div style={{ width:36, height:36, borderRadius:"50%", border:"1px solid rgba(255,255,255,.55)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="8.5" stroke="white" strokeWidth="1.2"/>
              <ellipse cx="10" cy="10" rx="4" ry="8.5" stroke="white" strokeWidth="1.2"/>
              <line x1="1.5" y1="10" x2="18.5" y2="10" stroke="white" strokeWidth="1.2"/>
              <line x1="10" y1="1.5" x2="10" y2="18.5" stroke="white" strokeWidth="1.2"/>
            </svg>
          </div>
          {/* JJ letters */}
          <svg width="42" height="22" viewBox="0 0 42 22" fill="none">
            <path d="M3 0v15c0 4-3 6-3 7M10 0v22M18 0v22M26 0v22M18 11h10" stroke="rgba(255,255,255,.8)" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span style={{ fontSize:10, color:"rgba(255,255,255,.5)", letterSpacing:".35em", lineHeight:1.8 }}>EST.&nbsp;&nbsp;2013</span>
          <div style={{ width:1, height:24, background:"rgba(255,255,255,.22)" }}/>
          <span style={{ fontSize:10, color:"rgba(255,255,255,.45)", letterSpacing:".2em", textTransform:"uppercase" }}>By Evgeny Demidenko</span>
        </div>

        {/* GIANT scrolling headline — exactly as in video frames about_045–050 */}
        <div ref={bigText} style={{ opacity:0, marginBottom:72 }}>
          <h2 style={{
            fontSize:"clamp(28px,4.5vw,60px)", fontWeight:300, color:"#fff",
            lineHeight:1.25, maxWidth:"100%",
          }}>
            Jesko Jets® is a private aviation operator<br/>
            with over <strong style={{fontWeight:400}}>5,000 missions</strong> completed<br/>
            across <strong style={{fontWeight:400}}>150+ countries</strong>. From international<br/>
            executives to global industries, our clients<br/>
            trust us to deliver on time, every time.
          </h2>
        </div>

        {/* 4-column feature cards */}
        <div ref={cardsRef} style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,260px),1fr))",
          gap:"1px", background:"rgba(255,255,255,.14)",
        }}>
          {ABOUT_CARDS.map((c,i) => (
            <div key={i} className="jj-about-card" style={{
              padding:"clamp(24px,4vw,44px)",
              background:"rgba(255,255,255,.10)",
              backdropFilter:"blur(6px)", opacity:0,
            }}>
              <div style={{ width:24, height:1, background:"rgba(255,255,255,.55)", marginBottom:16 }}/>
              <h3 style={{ fontSize:"clamp(16px,1.8vw,20px)", fontWeight:300, color:"#fff", lineHeight:1.3, marginBottom:14 }}>
                {c.t}
              </h3>
              <p style={{ fontSize:13, color:"rgba(255,255,255,.57)", lineHeight:1.75 }}>{c.b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════
   FLEET SECTION
   - Beige bg
   - "Fly in" left / "Luxury" right, jet parallaxes up between them
   - Below: "Gulfstream / 650ER" huge left, specs grid, Ultra-long-range right
══════════════════════════════════════════════════════════ */
function FleetSection() {
  const sec    = useRef();
  const jetRef = useRef();

  useEffect(() => {
    gsap.fromTo(jetRef.current,
      { y:90, scale:.83 },
      { y:-90, scale:1.18, ease:"none",
        scrollTrigger:{ trigger:sec.current, start:"top bottom", end:"bottom top", scrub:1.5 }
      }
    );
    gsap.fromTo(sec.current.querySelectorAll(".jj-fl"),
      { y:44, opacity:0 },
      { y:0, opacity:1, duration:.9, stagger:.08, ease:"power3.out",
        scrollTrigger:{ trigger:sec.current, start:"top 72%", once:true }
      }
    );
  }, []);

  return (
    <section id="our-fleet" ref={sec} style={{ background:"#e9ddd0", overflow:"hidden", position:"relative" }}>

      {/* Sub-labels */}
      <div className="jj-fl" style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:8, padding:"clamp(32px,5vw,60px) clamp(20px,5vw,56px) 0", opacity:0 }}>
        {["Fly the Legacy","Luxury that moves with you"].map(s=>(
          <span key={s} style={{ fontSize:10, color:"rgba(42,30,20,.38)", letterSpacing:".38em", textTransform:"uppercase" }}>{s}</span>
        ))}
      </div>

      {/* Giant type row */}
      <div style={{ position:"relative", minHeight:"clamp(220px,34vw,420px)", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 clamp(12px,3.5vw,48px)", overflow:"hidden" }}>
        <div className="jj-fl" style={{ opacity:0, flexShrink:0 }}>
          <div style={{ fontSize:"clamp(62px,12.5vw,185px)", fontWeight:200, lineHeight:.86, color:"rgba(42,30,20,.9)" }}>Fly in</div>
          <div style={{ fontSize:"clamp(13px,1.4vw,17px)", fontWeight:300, color:"rgba(42,30,20,.48)", marginTop:14, lineHeight:1.5 }}>Luxury that moves<br/>with you</div>
        </div>

        {/* Jet — center, parallax */}
        <div ref={jetRef} style={{
          position:"absolute", left:"50%", top:"50%",
          transform:"translate(-50%,-50%)",
          width:"clamp(200px,28vw,400px)", zIndex:3, pointerEvents:"none",
          filter:"drop-shadow(0 48px 64px rgba(0,0,0,.28))", willChange:"transform",
        }}>
          <img src={IMG.jet} alt="Gulfstream 650ER" style={{ width:"100%", height:"auto" }}/>
        </div>

        <div className="jj-fl" style={{ opacity:0, flexShrink:0 }}>
          <div style={{ fontSize:"clamp(62px,12.5vw,185px)", fontWeight:200, lineHeight:.86, color:"rgba(42,30,20,.9)", textAlign:"right" }}>Luxury</div>
        </div>
      </div>

      {/* Specs area */}
      <div className="jj-fl" style={{ maxWidth:1400, margin:"0 auto", padding:"0 clamp(20px,5vw,56px) clamp(56px,8vw,100px)", opacity:0 }}>
        <div style={{ height:1, background:"rgba(42,30,20,.1)", margin:"clamp(16px,3vw,40px) 0" }}/>

        {/* Name + ultra label row */}
        <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:24, marginBottom:36 }}>
          <div>
            <div style={{ fontSize:10, color:"rgba(42,30,20,.3)", letterSpacing:".4em", marginBottom:4, textTransform:"uppercase" }}>Gulfstream</div>
            <div style={{ fontSize:"clamp(42px,6vw,72px)", fontWeight:200, color:"rgba(42,30,20,.88)", lineHeight:1 }}>650ER</div>
          </div>
          <div style={{ textAlign:"right", maxWidth:400 }}>
            <div style={{ fontSize:"clamp(18px,2.5vw,28px)", fontWeight:300, color:"rgba(42,30,20,.8)", lineHeight:1.2, marginBottom:16 }}>Ultra-long-range<br/>Aircraft</div>
            <div style={{ fontSize:10, color:"rgba(42,30,20,.35)", letterSpacing:".38em", textTransform:"uppercase", marginBottom:10 }}>Direct Access to Private Travel</div>
            <p style={{ fontSize:14, fontWeight:300, color:"rgba(42,30,20,.55)", lineHeight:1.8 }}>
              A true time-saving machine it brings Tokyo and New York an hour closer, and at 92% of the speed of sound, it can circle the globe with just a single stop.
            </p>
          </div>
        </div>

        {/* Two-column specs grid */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,280px),1fr))", gap:"clamp(24px,5vw,64px)" }}>
          <div>
            {SPECS.map(([l,v])=>(
              <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid rgba(42,30,20,.08)" }}>
                <span style={{ fontSize:10, color:"rgba(42,30,20,.38)", letterSpacing:".2em", textTransform:"uppercase" }}>{l}</span>
                <span style={{ fontSize:12, fontWeight:400, color:"rgba(42,30,20,.78)" }}>{v}</span>
              </div>
            ))}
            <div style={{ fontSize:10, color:"rgba(42,30,20,.32)", letterSpacing:".4em", textTransform:"uppercase", margin:"18px 0 8px" }}>Specification</div>
            {CABIN.map(([l,v])=>(
              <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid rgba(42,30,20,.06)" }}>
                <span style={{ fontSize:11, color:"rgba(42,30,20,.52)", textTransform:"uppercase", letterSpacing:".1em" }}>{l}</span>
                <span style={{ fontSize:12, fontWeight:400, color:"rgba(42,30,20,.78)" }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ display:"flex", flexDirection:"column", justifyContent:"center", gap:20 }}>
            <p style={{ fontSize:14, fontWeight:300, color:"rgba(42,30,20,.55)", lineHeight:1.8 }}>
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
   Exact layout from video (frames globe_015–040):
   - Cream/off-white background
   - LEFT ~50%: "A BETTER WAY TO FLY" label, accordion list
   - RIGHT ~50%: sticky image that swaps when accordion item changes
   - Bottom: stats bar Countries 174 / Dubai / local time
══════════════════════════════════════════════════════════ */
function AdvantagesSection() {
  const sec    = useRef();
  const imgRef = useRef();
  const [active, setActive] = useState("pets");
  const time = useDubaiTime();
  const cur  = ADVS.find(a=>a.id===active);

  useEffect(() => {
    gsap.fromTo(sec.current.querySelectorAll(".jj-adv"),
      { y:40, opacity:0 },
      { y:0, opacity:1, duration:.9, stagger:.07, ease:"power3.out",
        scrollTrigger:{ trigger:sec.current, start:"top 72%", once:true }
      }
    );
  }, []);

  return (
    <section id="advantages" ref={sec} style={{ background:"#f2ece3" }}>
      <div style={{ maxWidth:1400, margin:"0 auto", padding:"clamp(56px,9vw,112px) clamp(20px,5vw,56px)" }}>

        <div className="jj-adv" style={{ opacity:0, marginBottom:40 }}>
          <span style={{ fontSize:10, color:"rgba(42,30,20,.3)", letterSpacing:".5em", textTransform:"uppercase" }}>A Better Way to Fly</span>
        </div>

        {/* Main grid: accordion left, sticky image right */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:24 }} className="jj-adv-grid">
          <style>{`
            @media(min-width:769px){ .jj-adv-grid{ grid-template-columns: 1fr 1fr !important; gap: clamp(24px,5vw,64px) !important; } }
          `}</style>

          {/* LEFT: Accordion */}
          <div>
            {ADVS.map((item)=>(
              <div key={item.id} className="jj-adv"
                style={{ borderTop:"1px solid rgba(42,30,20,.1)", cursor:"pointer", opacity:0 }}
                onClick={()=>setActive(item.id)}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"20px 0" }}>
                  <h3 style={{
                    fontSize:"clamp(20px,2.5vw,28px)", fontWeight:300,
                    color: active===item.id ? "rgba(42,30,20,.92)" : "rgba(42,30,20,.38)",
                    transition:"color .3s",
                  }}>{item.title}</h3>
                  <motion.span animate={{ rotate: active===item.id ? 45 : 0 }} transition={{ duration:.35 }}
                    style={{ fontSize:26, color:"rgba(42,30,20,.35)", marginLeft:12, flexShrink:0, lineHeight:1 }}>+</motion.span>
                </div>
                <AnimatePresence initial={false}>
                  {active===item.id && (
                    <motion.div
                      initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }}
                      exit={{ height:0, opacity:0 }} transition={{ duration:.42, ease:[.16,1,.3,1] }}
                      style={{ overflow:"hidden" }}>
                      <p style={{ fontSize:14, color:"rgba(42,30,20,.54)", lineHeight:1.78, paddingBottom:22 }}>{item.body}</p>
                      {/* Mobile image */}
                      <div className="jj-mob-img" style={{ aspectRatio:"16/9", overflow:"hidden", marginBottom:20 }}>
                        <motion.img src={item.img} alt={item.title}
                          style={{ width:"100%", height:"100%", objectFit:"cover" }}
                          initial={{ scale:1.07 }} animate={{ scale:1 }} transition={{ duration:.7 }}/>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* RIGHT: Sticky image — desktop only */}
          <div className="jj-desk-img jj-adv" style={{ position:"relative", overflow:"hidden", aspectRatio:"4/3", opacity:0 }}>
            <AnimatePresence mode="wait">
              <motion.img key={active} src={cur.img} alt={cur.title}
                style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }}
                initial={{ opacity:0, scale:1.06 }} animate={{ opacity:1, scale:1 }}
                exit={{ opacity:0, scale:.97 }} transition={{ duration:.55, ease:[.16,1,.3,1] }}/>
            </AnimatePresence>
          </div>
        </div>

        <style>{`
          .jj-mob-img{ display:block; }
          .jj-desk-img{ display:none!important; }
          @media(min-width:769px){ .jj-mob-img{ display:none!important; } .jj-desk-img{ display:block!important; } }
        `}</style>

        {/* Stats bar */}
        <div className="jj-adv" style={{ marginTop:"clamp(40px,7vw,80px)", opacity:0 }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", borderTop:"1px solid rgba(42,30,20,.1)", borderBottom:"1px solid rgba(42,30,20,.1)" }}>
            {[["Countries Supported","174"],["Based In","Dubai, UAE"],["Local Time",time]].map(([l,v],i)=>(
              <div key={i} style={{ padding:"clamp(16px,4vw,36px) clamp(8px,2vw,24px)", textAlign:"center", borderLeft:i>0?"1px solid rgba(42,30,20,.1)":"none" }}>
                <div style={{ fontSize:"clamp(22px,4vw,42px)", fontWeight:200, color:"rgba(42,30,20,.82)" }}>{v}</div>
                <div style={{ fontSize:10, color:"rgba(42,30,20,.3)", letterSpacing:".3em", textTransform:"uppercase", marginTop:6 }}>{l}</div>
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
   Exact from video (frames globe_005 + globe_050–070):
   - Near-black bg
   - GIANT "Global" text behind everything (very low opacity)
   - "Fly anywhere ——→ ✈" label + vertical cycling city list (right of it)
   - Real globe image centered below
   - Right: contact info + "Fly anywhere with total comfort..."
   - Bottom: white Contact form card
══════════════════════════════════════════════════════════ */
function GlobalSection() {
  const sec      = useRef();
  const globeRef = useRef();
  const bgWord   = useRef();
  const [ci, setCi] = useState(0); // current city index

  // Cycle through cities
  useEffect(() => {
    const id = setInterval(() => setCi(i => (i + 1) % CITIES.length), 1100);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    // Globe scales + fades in as you scroll to it
    gsap.fromTo(globeRef.current,
      { scale:.65, opacity:0 },
      { scale:1, opacity:1, ease:"none",
        scrollTrigger:{ trigger:sec.current, start:"top bottom", end:"60% center", scrub:1.8 }
      }
    );
    // bg "Global" word slow parallax
    gsap.fromTo(bgWord.current,
      { y:80 }, { y:-80, ease:"none",
        scrollTrigger:{ trigger:sec.current, start:"top bottom", end:"bottom top", scrub:2 }
      }
    );
    // Content fade-ups
    gsap.fromTo(sec.current.querySelectorAll(".jj-gl"),
      { y:40, opacity:0 },
      { y:0, opacity:1, duration:.9, stagger:.1, ease:"power3.out",
        scrollTrigger:{ trigger:sec.current, start:"top 65%", once:true }
      }
    );
  }, []);

  // Show a window of 6 cities around current index
  const visible = Array.from({ length:7 }, (_,i) => CITIES[(ci + i) % CITIES.length]);

  return (
    <section id="global" ref={sec} style={{ background:"#080808", position:"relative", overflow:"hidden" }}>

      {/* Giant "Global" bg text */}
      <div ref={bgWord} style={{
        position:"absolute", top:0, left:0, right:0, overflow:"hidden",
        display:"flex", justifyContent:"center",
        paddingTop:"clamp(20px,5vw,60px)", pointerEvents:"none", zIndex:0,
      }}>
        <span style={{
          fontSize:"clamp(90px,19vw,265px)", fontWeight:200,
          color:"rgba(255,255,255,.034)", letterSpacing:"-.02em", whiteSpace:"nowrap",
        }}>Global</span>
      </div>

      <div style={{ position:"relative", zIndex:1, maxWidth:1400, margin:"0 auto", padding:"clamp(80px,12vw,160px) clamp(20px,5vw,56px) 0" }}>

        {/* ── "Fly anywhere" row with city list ── */}
        <div className="jj-gl" style={{ opacity:0, display:"flex", alignItems:"flex-start", gap:"clamp(24px,4vw,64px)", marginBottom:"clamp(60px,10vw,120px)", flexWrap:"wrap" }}>
          {/* Left: "Fly anywhere ——→ ✈" */}
          <div style={{ display:"flex", alignItems:"center", gap:16, flexShrink:0, paddingTop:6 }}>
            <span style={{ fontSize:"clamp(22px,3vw,36px)", fontWeight:300, color:"#fff", whiteSpace:"nowrap" }}>Fly anywhere</span>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:"clamp(32px,4vw,60px)", height:1, background:"rgba(255,255,255,.35)" }}/>
              <span style={{ fontSize:"clamp(18px,2.5vw,28px)", color:"rgba(255,255,255,.7)" }}>✈</span>
            </div>
          </div>

          {/* Right: vertical cycling city list — exactly like video */}
          <div style={{ overflow:"hidden", height:"clamp(140px,20vw,220px)", position:"relative" }}>
            {/* Fade masks top/bottom */}
            <div style={{ position:"absolute", top:0, left:0, right:0, height:40, background:"linear-gradient(to bottom,#080808,transparent)", zIndex:2, pointerEvents:"none" }}/>
            <div style={{ position:"absolute", bottom:0, left:0, right:0, height:40, background:"linear-gradient(to top,#080808,transparent)", zIndex:2, pointerEvents:"none" }}/>
<motion.div
  animate={{ y: 0 }}
  style={{ display: "flex", flexDirection: "column" }}
>
  {visible.map((city, i) => {
    const isActive = i === 2; // middle item is highlighted

    return (
      <motion.div
        key={`${city}-${i}`} // fixed key
        initial={{ opacity: isActive ? 0 : 0.15 }}
        animate={{
          opacity: isActive ? 1 : i === 1 || i === 3 ? 0.35 : 0.15,
        }}
        transition={{ duration: 0.3 }} // smooth animation
        style={{
          fontSize: "clamp(20px,2.8vw,36px)",
          fontWeight: 300,
          color: "#fff",
          lineHeight: 1.35,
          paddingBottom: 4,
          whiteSpace: "nowrap",
        }}
      >
        {city}
      </motion.div>
    );
  })}
</motion.div>
          </div>
        </div>

        {/* ── Globe + stats row ── */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,240px),1fr))", gap:"clamp(28px,5vw,56px)", alignItems:"center", marginBottom:"clamp(56px,9vw,100px)" }}>

          {/* Left: contact / tagline */}
          <div className="jj-gl" style={{ opacity:0 }}>
            <h2 style={{ fontSize:"clamp(24px,3.2vw,44px)", fontWeight:200, color:"#fff", lineHeight:1.25, marginBottom:20 }}>
              Fly anywhere with<br/>total comfort<br/>and control
            </h2>
            <div style={{ width:28, height:1, background:"rgba(255,255,255,.25)", marginBottom:20 }}/>
            <a href="mailto:info@jeskojets.com" style={{ display:"block", fontSize:14, color:"rgba(255,255,255,.45)", marginBottom:6 }}>info@jeskojets.com</a>
            <a href="tel:+971544325050" style={{ display:"block", fontSize:14, color:"rgba(255,255,255,.45)", marginBottom:24 }}>+971 54 432 5050</a>
            <div style={{ fontSize:10, color:"rgba(255,255,255,.25)", letterSpacing:".4em", textTransform:"uppercase" }}>For Inquiries</div>
          </div>

          {/* Center: real globe image */}
          <div style={{ display:"flex", justifyContent:"center" }}>
            <div ref={globeRef} style={{ width:"clamp(220px,32vw,380px)", aspectRatio:"1", opacity:0, willChange:"transform,opacity" }}>
              <img src={IMG.globe} alt="globe" style={{ width:"100%", height:"100%", objectFit:"contain" }}/>
            </div>
          </div>

          {/* Right: 5K+ */}
          <div className="jj-gl" style={{ opacity:0 }}>
            <div style={{ fontSize:"clamp(52px,8vw,92px)", fontWeight:200, color:"#fff", lineHeight:1, marginBottom:8 }}>5K+</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,.28)", letterSpacing:".35em", textTransform:"uppercase", marginBottom:24 }}>Flights successfully arranged</div>
            <div style={{ height:1, background:"rgba(255,255,255,.08)", marginBottom:20 }}/>
            <p style={{ fontSize:13, color:"rgba(255,255,255,.38)", lineHeight:1.75 }}>
              Each journey reflects years of expertise, precision, and trust. From last-minute charters to intercontinental business routes — Jesko Jets ensures safety, discretion, and excellence in every flight.
            </p>
          </div>
        </div>

        {/* Cities horizontal ticker */}
        <div className="jj-gl" style={{
          overflow:"hidden", marginBottom:0, opacity:0,
          maskImage:"linear-gradient(90deg,transparent,black 6%,black 94%,transparent)",
          WebkitMaskImage:"linear-gradient(90deg,transparent,black 6%,black 94%,transparent)",
        }}>
          <motion.div style={{ display:"flex", gap:28, whiteSpace:"nowrap" }}
            animate={{ x:["0%","-50%"] }} transition={{ duration:44, repeat:Infinity, ease:"linear" }}>
            {[...CITIES,...CITIES].map((c,i)=>(
              <span key={i} style={{ fontSize:12, color:"rgba(255,255,255,.18)", letterSpacing:".22em", textTransform:"uppercase", flexShrink:0 }}>
                {c}<span style={{ color:"rgba(255,255,255,.07)", margin:"0 14px" }}>·</span>
              </span>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Contact form */}
      <ContactFormStrip />

      {/* Footer */}
      <div style={{ maxWidth:1400, margin:"0 auto", padding:"22px clamp(20px,5vw,56px)", borderTop:"1px solid rgba(255,255,255,.06)", display:"flex", flexWrap:"wrap", gap:16, justifyContent:"space-between", alignItems:"center" }}>
        {["©2026 JESKO JETS. ALL RIGHTS RESERVED","PRIVACY POLICY","MADE BY THE FIRST THE LAST"].map(s=>(
          <span key={s} style={{ fontSize:11, color:"rgba(255,255,255,.18)", letterSpacing:".2em" }}>{s}</span>
        ))}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════
   CONTACT FORM STRIP (white card at bottom of Global)
══════════════════════════════════════════════════════════ */
function ContactFormStrip() {
  const [v, setV] = useState({ name:"", email:"", phone:"", arriving:"" });
  const [sent, setSent] = useState(false);
  const F = [{k:"name",l:"NAME",p:"Type..."},{k:"email",l:"EMAIL",p:"Email..."},{k:"phone",l:"PHONE",p:"Phone..."},{k:"arriving",l:"ARRIVING",p:"City, Country..."}];

  return (
    <div style={{ maxWidth:1400, margin:"48px auto 0", padding:"0 clamp(20px,5vw,56px)" }}>
      <div style={{ background:"rgba(255,255,255,.97)", borderRadius:4, padding:"clamp(28px,5vw,52px)" }}>
        {!sent ? (
          <>
            <h3 style={{ fontSize:"clamp(28px,4vw,44px)", fontWeight:200, color:"#111", marginBottom:36 }}>Contact</h3>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,180px),1fr))", gap:"clamp(16px,2vw,28px)", marginBottom:24 }}>
              {F.map(f=>(
                <div key={f.k}>
                  <div style={{ fontSize:9, letterSpacing:".42em", color:"rgba(17,17,17,.38)", marginBottom:8, textTransform:"uppercase" }}>{f.l}</div>
                  <input type="text" placeholder={f.p} value={v[f.k]} onChange={e=>setV({...v,[f.k]:e.target.value})}
                    style={{ width:"100%", fontSize:14, color:"#111", paddingBottom:10, borderBottom:"1px solid rgba(17,17,17,.14)", background:"transparent" }}/>
                </div>
              ))}
            </div>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
              <label style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer" }}>
                <input type="checkbox" style={{ accentColor:"#111", width:12, height:12 }}/>
                <span style={{ fontSize:9, color:"rgba(17,17,17,.35)", letterSpacing:".2em", textTransform:"uppercase" }}>
                  By submitting, you agree to our <span style={{ textDecoration:"underline" }}>Privacy Policy</span>
                </span>
              </label>
              <button onClick={()=>setSent(true)}
                style={{ width:44, height:44, borderRadius:"50%", background:"#111", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, transition:"transform .2s" }}
                onMouseEnter={e=>e.currentTarget.style.transform="scale(1.1)"}
                onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
                <span style={{ color:"#fff" }}>✈</span>
              </button>
            </div>
          </>
        ) : (
          <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} style={{ textAlign:"center", padding:"32px 0" }}>
            <div style={{ fontSize:36, marginBottom:12 }}>✈</div>
            <h3 style={{ fontSize:28, fontWeight:200, color:"#111", marginBottom:8 }}>Request sent. Thank you!</h3>
            <p style={{ fontSize:14, color:"rgba(17,17,17,.42)" }}>Our team will get back to you shortly.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   BOOKING MODAL
══════════════════════════════════════════════════════════ */
function BookModal({ open, onClose }) {
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name:"", email:"", phone:"", arriving:"" });
  const close = () => { setDone(false); setF({ name:"", email:"", phone:"", arriving:"" }); onClose(); };
  const FIELDS = [{k:"name",l:"Name",p:"Full name"},{k:"email",l:"Email",p:"your@email.com"},{k:"phone",l:"Phone",p:"+1 000 000 0000"},{k:"arriving",l:"Arriving",p:"City, Country"}];

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
          onClick={close}
          style={{ position:"fixed", inset:0, zIndex:800, display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.72)", backdropFilter:"blur(8px)" }}/>
          <motion.div
            initial={{ y:80, opacity:0 }} animate={{ y:0, opacity:1 }} exit={{ y:40, opacity:0 }}
            transition={{ duration:.5, ease:[.16,1,.3,1] }}
            onClick={e=>e.stopPropagation()}
            style={{ position:"relative", width:"100%", maxWidth:480, background:"#fff", borderRadius:"12px 12px 0 0" }}>
            {!done ? (
              <div style={{ padding:"clamp(28px,5vw,44px)" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
                  <div>
                    <div style={{ fontSize:9, letterSpacing:".45em", color:"rgba(17,17,17,.3)", marginBottom:4, textTransform:"uppercase" }}>Gulfstream 650ER</div>
                    <h3 style={{ fontSize:28, fontWeight:200, color:"#111" }}>Book the Flight</h3>
                  </div>
                  <button onClick={close} style={{ fontSize:12, color:"rgba(17,17,17,.35)", letterSpacing:".1em" }}>Close ✕</button>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
                  {FIELDS.map(fi=>(
                    <div key={fi.k}>
                      <div style={{ fontSize:9, letterSpacing:".38em", color:"rgba(17,17,17,.35)", marginBottom:6, textTransform:"uppercase" }}>{fi.l}</div>
                      <input type="text" placeholder={fi.p} value={f[fi.k]} onChange={e=>setF({...f,[fi.k]:e.target.value})}
                        style={{ width:"100%", fontSize:14, color:"#111", paddingBottom:10, borderBottom:"1px solid rgba(17,17,17,.13)", background:"transparent" }}/>
                    </div>
                  ))}
                  <button onClick={()=>setDone(true)}
                    style={{ marginTop:4, padding:15, background:"#111", color:"#fff", fontSize:11, letterSpacing:".22em", textTransform:"uppercase", transition:"opacity .2s" }}
                    onMouseEnter={e=>e.currentTarget.style.opacity=".85"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>Submit</button>
                  <p style={{ fontSize:9, color:"rgba(17,17,17,.22)", textAlign:"center", letterSpacing:".2em", textTransform:"uppercase" }}>
                    By submitting, you agree to our Privacy Policy
                  </p>
                </div>
              </div>
            ) : (
              <motion.div initial={{ opacity:0, scale:.96 }} animate={{ opacity:1, scale:1 }}
                style={{ padding:"52px 40px", textAlign:"center" }}>
                <div style={{ fontSize:40, marginBottom:16 }}>✈</div>
                <h3 style={{ fontSize:26, fontWeight:200, color:"#111", marginBottom:8 }}>Request sent. Thank you!</h3>
                <p style={{ fontSize:14, color:"rgba(17,17,17,.4)", marginBottom:32 }}>Our team will get back to you shortly.</p>
                <button onClick={close}
                  style={{ padding:"11px 32px", border:"1px solid rgba(17,17,17,.15)", fontSize:11, letterSpacing:".2em", textTransform:"uppercase", color:"#111", background:"none", transition:"all .2s" }}
                  onMouseEnter={e=>{e.currentTarget.style.background="#111";e.currentTarget.style.color="#fff";}}
                  onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="#111";}}>Close</button>
              </motion.div>
            )}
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
    setTimeout(() => gsap.to(".jj-book-pill", { opacity:1, duration:.8 }), 500);
  }, []);

  return (
    <>
      <CSS />

      {/* Loader */}
      <AnimatePresence>
        {!loaded && <Loader onDone={handleDone}/>}
      </AnimatePresence>

      {/* Main site fades in after loader */}
      <motion.div initial={{ opacity:0 }} animate={loaded ? { opacity:1 } : {}} transition={{ duration:.5 }}>
        <Navbar onBook={()=>setBookOpen(true)}/>
        <HeroSection/>
        <AboutSection/>
        <FleetSection/>
        <AdvantagesSection/>
        <GlobalSection/>
      </motion.div>

      {/* Fixed pill button */}
      <button className="jj-book-pill" onClick={()=>setBookOpen(true)} style={{
        position:"fixed", bottom:26, left:"50%", transform:"translateX(-50%)",
        zIndex:400, display:"flex", alignItems:"center", gap:10,
        padding:"13px 26px", borderRadius:999,
        background:"rgba(255,255,255,.95)", color:"#0a0a0a",
        fontSize:13, fontWeight:400, letterSpacing:".04em",
        boxShadow:"0 8px 32px rgba(0,0,0,.3)",
        transition:"transform .2s, box-shadow .2s",
        whiteSpace:"nowrap", opacity:0, border:"none", cursor:"pointer",
      }}
        onMouseEnter={e=>{e.currentTarget.style.transform="translateX(-50%) scale(1.04)";e.currentTarget.style.boxShadow="0 12px 40px rgba(0,0,0,.4)";}}
        onMouseLeave={e=>{e.currentTarget.style.transform="translateX(-50%) scale(1)";e.currentTarget.style.boxShadow="0 8px 32px rgba(0,0,0,.3)";}}>
        Book the Flight <span style={{ fontSize:16 }}>✈</span>
      </button>

      <BookModal open={bookOpen} onClose={()=>setBookOpen(false)}/>
    </>
  );
}