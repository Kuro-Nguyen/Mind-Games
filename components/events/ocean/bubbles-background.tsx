export function BubblesBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: `
        .sea-bubble {
          position: absolute;
          bottom: -20px;
          background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.05) 60%, rgba(34, 211, 238, 0.2));
          border-radius: 50%;
          box-shadow: inset 0 0 10px rgba(255, 255, 255, 0.2);
          animation: rise infinite ease-in;
        }
        .sea-bubble:nth-child(1) { width: 40px; height: 40px; left: 10%; animation-duration: 8s; }
        .sea-bubble:nth-child(2) { width: 20px; height: 20px; left: 20%; animation-duration: 5s; animation-delay: 1s; }
        .sea-bubble:nth-child(3) { width: 50px; height: 50px; left: 35%; animation-duration: 10s; animation-delay: 2s; }
        .sea-bubble:nth-child(4) { width: 30px; height: 30px; left: 50%; animation-duration: 7s; }
        .sea-bubble:nth-child(5) { width: 25px; height: 25px; left: 65%; animation-duration: 6s; animation-delay: 3s; }
        .sea-bubble:nth-child(6) { width: 45px; height: 45px; left: 80%; animation-duration: 9s; animation-delay: 1.5s; }
        .sea-bubble:nth-child(7) { width: 15px; height: 15px; left: 90%; animation-duration: 4s; animation-delay: 4s; }
        
        @keyframes rise {
          0% { bottom: -50px; transform: translateX(0); opacity: 0; }
          20% { opacity: 1; }
          100% { bottom: 110vh; transform: translateX(calc(100px - 50vw * 0.1)); opacity: 0; }
        }
      `}} />
      <div className="sea-bubble"></div><div className="sea-bubble"></div>
      <div className="sea-bubble"></div><div className="sea-bubble"></div>
      <div className="sea-bubble"></div><div className="sea-bubble"></div>
      <div className="sea-bubble"></div>
    </div>
  );
}
