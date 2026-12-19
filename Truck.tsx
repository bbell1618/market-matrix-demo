export function Truck() {
  return (
    <svg viewBox="0 0 330 112" width="100%" aria-hidden="true">
      <defs>
        <linearGradient id="trailer" x2="0" y2="1">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#c7daee" />
        </linearGradient>
        <linearGradient id="cab" x2="0.3" y2="1">
          <stop stopColor="#508de9" />
          <stop offset="1" stopColor="#1b50a9" />
        </linearGradient>
      </defs>
      <path fill="#e8f2ff" d="M0 0h330v112H0z" />
      <circle cx="267" cy="32" r="22" fill="white" />
      <path fill="#d3e5fa" d="M0 59 36 22 58 43 101 28 210 68 254 40 275 52 310 23 330 40V98H0" />
      <path fill="#bed8f4" d="M0 36 39 68 94 51 251 75 319 46 330 52V98H0" />
      {[12, 29, 46, 278, 304, 320].map((x, i) => (
        <path
          key={x}
          fill="#93b9e0"
          transform={`translate(${x} ${i % 2 ? 8 : 0})`}
          d="M0 46l-8 19h4l-7 14h9v12h4V79h9L4 65h4Z"
        />
      ))}
      <path stroke="#9bbddd" strokeWidth="2" d="M0 91h330" />
      <ellipse cx="161" cy="93" rx="115" ry="4" fill="#99badb" />
      <path fill="#263e59" d="M57 68H253V83H57z" />
      <rect x="54" y="22" width="143" height="50" rx="2" fill="url(#trailer)" stroke="#8eabc9" />
      {Array.from({ length: 27 }, (_, i) => (
        <path key={i} d={`M${59 + i * 5} 25v43`} stroke="#9fb8cf" opacity=".4" />
      ))}
      <path stroke="#84a3c3" strokeWidth="2" d="M55 69h141" />
      <path stroke="#db7849" strokeWidth="2" strokeDasharray="9 10" d="M56 69h140" />
      <path fill="url(#cab)" d="M201 77V24Q224 24 232 43L241 46 249 61 264 65Q269 66 269 80H201Z" />
      <path fill="#1d3657" d="M223 47H238L245 61H223ZM248 60l-6-13 4 2 6 12Z" />
      <path stroke="#f2f7ff" fill="none" d="M220 46v28h10M224 65h5" />
      <path stroke="#91abc2" strokeWidth="4" d="M260 80h13M204 79h21" />
      <path stroke="#ffce76" strokeWidth="4" d="M262 72h6" />
      {[75, 99, 185, 209, 246].map((x) => (
        <g key={x}>
          <circle cx={x} cy="82" r="11" fill="#19314d" />
          <circle cx={x} cy="82" r="6.5" fill="#d5e0ec" />
          <circle cx={x} cy="82" r="3" fill="#627c99" />
        </g>
      ))}
    </svg>
  )
}
