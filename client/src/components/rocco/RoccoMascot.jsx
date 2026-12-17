    import roccoImage from '../../assets/rocco.webp';

/**
 * Animated Rocco. Body image hai, chehra (aankhen + muskurahat) SVG se banta hai.
 * Naya reaction: FACES mein chehra jodein aur rocco.css mein `.rm-<naam>` animation.
 * head: true ho to sirf chehra (avatar ke liye)
 */
const heart = (x, y, s = 1) =>
  `M${x} ${y + 46 * s}C${x - 70 * s} ${y} ${x - 48 * s} ${y - 52 * s} ${x} ${y - 16 * s}C${x + 48 * s} ${y - 52 * s} ${x + 70 * s} ${y} ${x} ${y + 46 * s}Z`;
const star = (x, y, r = 50) =>
  `M${x} ${y - r}l${r * 0.29} ${r * 0.65} ${r * 0.71} ${r * 0.07}-${r * 0.53} ${r * 0.48} ${r * 0.15} ${r * 0.7}-${r * 0.62}-${r * 0.36}-${r * 0.62} ${r * 0.36} ${r * 0.15}-${r * 0.7}-${r * 0.53}-${r * 0.48} ${r * 0.71}-${r * 0.07}z`;

const Line = ({ d, ...rest }) => <path className="rm-line" d={d} {...rest} />;
const Oval = ({ x, y, rx = 36, ry = 50, className = '' }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} className={`rm-fill ${className}`} />;
const OpenSmile = () => <path className="rm-fill" d="M590 500Q640 590 690 500Z" />;

const Wink = () => (
  <>
    <ellipse cx="498" cy="469" rx="40" ry="57" transform="rotate(8 498 469)" className="rm-fill rm-eye" />
    <Line d="M826 461Q778 466 738 497Q786 494 828 514" />
    <Line d="M600 505Q636 545 672 508" />
  </>
);

const FACES = {
  happy: () => (
    <>
      <Line d="M458 488Q498 428 538 488" />
      <Line d="M740 488Q780 428 822 488" />
      <OpenSmile />
    </>
  ),
  thinking: () => (
    <g className="rm-look">
      <Oval x="505" y="448" rx={34} ry={46} />
      <Oval x="775" y="448" rx={34} ry={46} />
      <Oval x="645" y="522" rx={17} ry={14} />
    </g>
  ),
  curious: () => (
    <g className="rm-look">
      <Oval x="505" y="478" rx={42} ry={56} />
      <Oval x="778" y="478" rx={42} ry={56} />
      <Line d="M615 540Q640 555 665 540" />
    </g>
  ),
  love: () => (
    <>
      <path className="rm-heart rm-beat" d={heart(500, 462)} />
      <path className="rm-heart rm-beat" d={heart(780, 462)} />
      <OpenSmile />
    </>
  ),
  excited: () => (
    <>
      <path className="rm-gold rm-beat" d={star(500, 462, 62)} />
      <path className="rm-gold rm-beat" d={star(780, 462, 62)} />
      <OpenSmile />
    </>
  ),
  surprised: () => (
    <>
      <Oval x="500" y="455" rx={46} ry={62} />
      <Oval x="780" y="455" rx={46} ry={62} />
      <circle className="rm-line" cx="640" cy="535" r="24" />
    </>
  ),
  sad: () => (
    <>
      <Line d="M455 455Q500 500 545 488" />
      <Line d="M735 488Q780 500 825 455" />
      <Line d="M598 545Q638 505 678 545" />
      <path className="rm-fill rm-tear" d="M488 505q-30 42 0 52t0-52z" />
    </>
  ),
  cool: () => (
    <g className="rm-shades">
      <path d="M430 425H590Q590 525 510 525T430 425ZM700 425H860Q860 525 780 525T700 425Z" />
      <path className="rm-line" d="M430 425H860" />
      <Line d="M605 552Q655 570 690 535" />
    </g>
  ),
  money: () => (
    <>
      <text className="rm-dollar rm-beat" x="500" y="515">$</text>
      <text className="rm-dollar rm-beat" x="780" y="515">$</text>
      <OpenSmile />
    </>
  ),
  laugh: () => (
    <>
      <Line d="M465 425L540 465L465 505" />
      <Line d="M815 425L740 465L815 505" />
      <path className="rm-fill" d="M570 500Q640 620 710 500Z" />
    </>
  ),
  confused: () => (
    <>
      <Oval x="500" y="450" rx={44} ry={60} />
      <Line d="M745 475H820" />
      <Line d="M585 535q25-30 55 0t55 0" />
    </>
  ),
  sleepy: () => (
    <>
      <Line d="M460 475Q500 500 540 475" />
      <Line d="M740 475Q780 500 820 475" />
      <Oval x="640" y="535" rx={18} ry={18} className="rm-beat" />
    </>
  ),
};

// Sir ke upar/aas paas ke chhote effects (sirf poore Rocco par)
const Bubble = ({ children }) => (
  <g className="rm-thought">
    <circle cx="985" cy="330" r="22" />
    <circle cx="1045" cy="255" r="36" />
    <circle cx="1040" cy="120" r="110" />
    <text x="1040" y="175">{children}</text>
  </g>
);
const Floating = ({ className, shape }) => (
  <g className={`rm-floating ${className}`}>
    {[
      [150, 330],
      [1070, 230],
      [1110, 640],
      [110, 860],
    ].map(([x, y]) => (
      <path key={`${x}-${y}`} d={shape(x, y)} />
    ))}
  </g>
);
const EXTRAS = {
  thinking: () => <Bubble>?</Bubble>,
  confused: () => <Bubble>?!</Bubble>,
  surprised: () => <Bubble>!</Bubble>,
  love: () => <Floating className="rm-fx-heart" shape={(x, y) => heart(x, y, 0.9)} />,
  happy: () => <Floating className="rm-fx-star" shape={(x, y) => star(x, y, 46)} />,
  excited: () => <Floating className="rm-fx-star" shape={(x, y) => star(x, y, 58)} />,
  sleepy: () => (
    <g className="rm-zzz">
      <text x="930" y="330" fontSize="90">z</text>
      <text x="1010" y="230" fontSize="120">z</text>
      <text x="1100" y="120" fontSize="160">Z</text>
    </g>
  ),
};

export default function RoccoMascot({ mood = 'idle', head = false, className = '' }) {
  const Face = FACES[mood] || Wink;
  const Extra = !head && EXTRAS[mood];
  return (
    <svg
      className={`rm rm-${mood} ${head ? 'rm-head' : ''} ${className}`}
      viewBox={head ? '190 30 850 850' : '60 0 1100 1278'}
      aria-hidden="true"
      focusable="false"
    >
      <g className="rm-body">
        <image href={roccoImage} width="1230" height="1278" />
        <g className="rm-face">
          <Face />
        </g>
      </g>
      {Extra && <Extra />}
    </svg>
  );
}