"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "./story.css";

const scenes = [
  ["50% 0.6%", "Bring on the rain."],
  ["99.4% 0.6%", "Your gutters are overflowing."],
  ["0.6% 50%", "Your bill shouldn’t be."],
  ["50% 50%", "We clear the leaves."],
  ["99.4% 50%", "And take the mess with us."],
  ["0.6% 99.4%", "You stay off the ladder."],
  ["50% 99.4%", ""],
];

export default function Home() {
  const reel = useRef<HTMLElement>(null);
  const [paused, pause] = useState(false);
  useEffect(() => {
    const el = reel.current!;
    const frames = Array.from(el.querySelectorAll<HTMLElement>(".shot"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function render() {
      const span = el.offsetHeight - el.children[0].clientHeight;
      const progress = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / span));
      const position = progress * (frames.length - 1);
      el.style.setProperty("--arrow", progress > .055 ? "hidden" : "visible");
      el.style.setProperty("--progress", String(progress));
      frames.forEach((frame, i) => {
        const distance = position - i;
        const fade = reduced.matches ? Number(Math.round(position) >= i) :
          Math.min(1, Math.max(0, (distance + .76) * 2));
        frame.style.opacity = String(fade);
        frame.style.visibility = distance > 1 || !fade ? "hidden" : "visible";
        frame.style.setProperty("--zoom", String(reduced.matches ? 1 : 1.08 + distance * .1));
        frame.style.setProperty("--copy", String(reduced.matches ? 1 : Math.min(1, Math.max(0, 2 - Math.abs(distance)*4))));
      });
    }
    render();
    window.addEventListener("scroll", render, {passive:true});
    window.addEventListener("resize", render);
    return () => {
      window.removeEventListener("scroll", render);
      window.removeEventListener("resize", render);
    };
  }, []);
  return <main className="film">
    <section ref={reel} className="reel" aria-label="Gutter cleaning">
      <div className="screen">
        {scenes.map(([position, caption], i) => <div key={position} className="shot" aria-hidden={i>0}>
          <div className="still" style={{backgroundPosition:position}} />
          {i===0 ? <h1>Bring on<br className="phone"/> the rain.</h1> : <p>{caption}</p>}
        </div>)}
        <div className={paused ? "weather stopped" : "weather"} aria-hidden>
          {Array.from({length:100}, (_,i)=><i key={i} style={{left:(i*37%107)+"%",animationDelay:-(i*17%97)/51+"s",animationDuration:(.85+i%10*.085)+"s"}}/>)}
        </div>
        <header>
          <a className="word" href="#">guttermade</a>
          <Link className="pro" href="/auth?pro=yes">Become a contractor</Link>
          <Link href="/auth">Sign in</Link>
          <a className="orange" href="#pricing">Pricing <ArrowDown size={16}/></a>
        </header>
        <a className="advance" href="#overflow" aria-label="Follow the rain down to the gutter"><ArrowDown size={32} strokeWidth={1.5}/></a>
        <div className="controls">
          <a href="#pricing">Gutter cleaning from $199 <ArrowUpRight size={16}/></a>
          <button aria-label={paused?"Play rain":"Pause rain"} onClick={()=>pause(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>
        </div>
        <div className="track"/>
      </div>
      <div id="overflow"/>
    </section>
    <section id="pricing">
      <div className="word">guttermade</div>
      <h2>How many stories? That’s your price.</h2>
      <div className="rates">
        <div>One story<strong>$199</strong></div>
        <div>Two stories<strong>$249</strong></div>
      </div>
      <p>One flat rate for the whole house. No measuring gutters. No waiting for bids.</p>
      <Link className="orange" href="/auth">Join the waitlist <ArrowUpRight size={19}/></Link>
      <small>We’re opening ZIP by ZIP as local contractors join.<br/>No appointment or payment today.</small>
      <footer>Clean gutters professionally? <Link href="/auth?pro=yes">Register your service area ↗</Link></footer>
    </section>
  </main>;
}
