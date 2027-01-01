// 홈의 공연 장면: 무대(stage.svg), 연주하는 다섯 멤버, 관객(crowd.svg)
// 멤버에 커서를 올리면 파랗게 빛난다. 멤버의 위치와 크기는 style.css에서 정한다.
import { sessionLabel } from "../sessions.js";

const VIEW = { viewBox: "500 0 440 850", "aria-hidden": true };

// 뒤에 있는 멤버부터 그린다
const ORDER = ["drum", "keyboard", "bass", "guitar", "vocal"];

// 멤버 그림. 발이 (0, 0)이고 위로 갈수록 y가 작아진다. var(--c)는 그 세션의 조명 색이다.
const MEMBERS = {
  drum: (
    <>
      <path d="M-150 0H150L170 32H-170Z" fill="#0c0a14"/>
      <path d="M-150 0H150" stroke="var(--c)" strokeWidth="2"/>
      <g className="halo" fill="var(--c)" filter="url(#glow)">
      <use href="#drum-body"/>
      <use href="#drum-front"/>
      </g>
      <g fill="var(--c)" transform="translate(-2.2 -2.4)">
      <use href="#drum-body"/>
      </g>
      <g fill="#fff" opacity=".55" transform="translate(1.6 -1.6)">
      <use href="#drum-body"/>
      </g>
      <g fill="#05050a">
      <use href="#drum-body"/>
      </g>
      <g transform="translate(-130 -206) scale(1.1)">
      <path d="M40 76V180" stroke="#03140a" strokeWidth="3.4"/>
      <g transform="rotate(-13 40 76)">
      <ellipse cx="40" cy="77.6" rx="34" ry="7" fill="#03140a"/>
      <ellipse cx="40" cy="76" rx="34" ry="6.4" fill="#fff"/>
      <ellipse cx="40" cy="76" rx="23.1" ry="4.2" fill="none" stroke="#37c46d" strokeWidth="1.1"/>
      <ellipse cx="40" cy="75.6" rx="12.9" ry="2.6" fill="#8fe3ab"/>
      <path d="M34 75q6-8 12 0z" fill="#0f6b36"/>
      <path d="M40 71v-5" stroke="#03140a" strokeWidth="2.6"/>
      </g>
      <path d="M170 42V180" stroke="#03140a" strokeWidth="3.4"/>
      <g transform="rotate(14 170 42)">
      <ellipse cx="170" cy="43.6" rx="38" ry="7" fill="#03140a"/>
      <ellipse cx="170" cy="42" rx="38" ry="6.4" fill="#fff"/>
      <ellipse cx="170" cy="42" rx="25.8" ry="4.2" fill="none" stroke="#37c46d" strokeWidth="1.1"/>
      <ellipse cx="170" cy="41.6" rx="14.4" ry="2.6" fill="#8fe3ab"/>
      <path d="M164 41q6-8 12 0z" fill="#0f6b36"/>
      <path d="M170 37v-5" stroke="#03140a" strokeWidth="2.6"/>
      </g>
      <path d="M108 74V110M100 92h16" stroke="#03140a" strokeWidth="5"/>
      <g transform="rotate(7 80 74)">
      <path d="M57 74v28a23 8 0 0 0 46 0v-28z" fill="#0f6b36"/>
      <path d="M57 74v28a23 8 0 0 0 13.7 6.8V74z" fill="#37c46d"/>
      <rect x="64.4" y="85" width="3.6" height="19" rx="1.6" fill="#fff"/>
      <rect x="78.2" y="87" width="3.6" height="19" rx="1.6" fill="#fff"/>
      <rect x="92" y="85" width="3.6" height="19" rx="1.6" fill="#fff"/>
      <path d="M55.5 99v4a24.5 8 0 0 0 49 0v-4a24.5 8 0 0 1 -49 0z" fill="#03140a"/>
      <ellipse cx="80" cy="76" rx="24.5" ry="9" fill="#03140a"/>
      <ellipse cx="80" cy="73" rx="23" ry="7.5" fill="#fff"/>
      </g>
      <g transform="rotate(-7 134 74)">
      <path d="M110 74v30a24 8 0 0 0 48 0v-30z" fill="#0f6b36"/>
      <path d="M110 74v30a24 8 0 0 0 14.3 6.8V74z" fill="#37c46d"/>
      <rect x="117.8" y="85" width="3.6" height="21" rx="1.6" fill="#fff"/>
      <rect x="132.2" y="87" width="3.6" height="21" rx="1.6" fill="#fff"/>
      <rect x="146.6" y="85" width="3.6" height="21" rx="1.6" fill="#fff"/>
      <path d="M108.5 101v4a25.5 8 0 0 0 51 0v-4a25.5 8 0 0 1 -51 0z" fill="#03140a"/>
      <ellipse cx="134" cy="76" rx="25.5" ry="9" fill="#03140a"/>
      <ellipse cx="134" cy="73" rx="24" ry="7.5" fill="#fff"/>
      </g>
      <g transform="rotate(0 182 128)">
      <path d="M156 128v46a26 8 0 0 0 52 0v-46z" fill="#0f6b36"/>
      <path d="M156 128v46a26 8 0 0 0 15.6 6.8V128z" fill="#37c46d"/>
      <rect x="164.6" y="139" width="3.6" height="37" rx="1.6" fill="#fff"/>
      <rect x="180.2" y="141" width="3.6" height="37" rx="1.6" fill="#fff"/>
      <rect x="195.7" y="139" width="3.6" height="37" rx="1.6" fill="#fff"/>
      <path d="M154.5 171v4a27.5 8 0 0 0 55 0v-4a27.5 8 0 0 1 -55 0z" fill="#03140a"/>
      <ellipse cx="182" cy="130" rx="27.5" ry="9" fill="#03140a"/>
      <ellipse cx="182" cy="127" rx="26" ry="7.5" fill="#fff"/>
      </g>
      <path d="M66 172L50 178M150 172L166 178" stroke="#03140a" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="108" cy="144" r="50" fill="#03140a"/>
      <circle cx="108" cy="144" r="46" fill="#37c46d"/>
      <circle cx="108" cy="144" r="41" fill="#03140a"/>
      <circle cx="108" cy="144" r="39" fill="#fff"/>
      <rect x="104.5" y="92" width="7" height="12" rx="2" fill="#03140a" transform="rotate(22.5 108 144)"/>
      <rect x="106.5" y="94" width="3" height="8" rx="1" fill="#fff" transform="rotate(22.5 108 144)"/>
      <rect x="104.5" y="92" width="7" height="12" rx="2" fill="#03140a" transform="rotate(67.5 108 144)"/>
      <rect x="106.5" y="94" width="3" height="8" rx="1" fill="#fff" transform="rotate(67.5 108 144)"/>
      <rect x="104.5" y="92" width="7" height="12" rx="2" fill="#03140a" transform="rotate(112.5 108 144)"/>
      <rect x="106.5" y="94" width="3" height="8" rx="1" fill="#fff" transform="rotate(112.5 108 144)"/>
      <rect x="104.5" y="92" width="7" height="12" rx="2" fill="#03140a" transform="rotate(157.5 108 144)"/>
      <rect x="106.5" y="94" width="3" height="8" rx="1" fill="#fff" transform="rotate(157.5 108 144)"/>
      <rect x="104.5" y="92" width="7" height="12" rx="2" fill="#03140a" transform="rotate(202.5 108 144)"/>
      <rect x="106.5" y="94" width="3" height="8" rx="1" fill="#fff" transform="rotate(202.5 108 144)"/>
      <rect x="104.5" y="92" width="7" height="12" rx="2" fill="#03140a" transform="rotate(247.5 108 144)"/>
      <rect x="106.5" y="94" width="3" height="8" rx="1" fill="#fff" transform="rotate(247.5 108 144)"/>
      <rect x="104.5" y="92" width="7" height="12" rx="2" fill="#03140a" transform="rotate(292.5 108 144)"/>
      <rect x="106.5" y="94" width="3" height="8" rx="1" fill="#fff" transform="rotate(292.5 108 144)"/>
      <rect x="104.5" y="92" width="7" height="12" rx="2" fill="#03140a" transform="rotate(337.5 108 144)"/>
      <rect x="106.5" y="94" width="3" height="8" rx="1" fill="#fff" transform="rotate(337.5 108 144)"/>
      <path d="M115 114L90 149H106L100 175L127 137H111Z" fill="#0f6b36"/>
      </g>
      <use href="#drum-front"/>
      <rect className="hit" x="-75" y="-320" width="150" height="320" fill="transparent" />
    </>
  ),
  keyboard: (
    <>
      <ellipse cy="4" rx="115" ry="16" fill="var(--c)" opacity=".4" filter="url(#soft)"/>
      <g className="halo" fill="var(--c)" filter="url(#glow)">
      <use href="#keyboard-body"/>
      <use href="#keyboard-front"/>
      </g>
      <g fill="var(--c)" transform="translate(-2.2 -2.4)">
      <use href="#keyboard-body"/>
      </g>
      <g fill="#fff" opacity=".55" transform="translate(1.6 -1.6)">
      <use href="#keyboard-body"/>
      </g>
      <g fill="#05050a">
      <use href="#keyboard-body"/>
      </g>
      <path d="M-58-132L52-4M52-132L-58-4" stroke="#07070c" strokeWidth="7"/>
      <path d="M-58-134L52-6M52-134L-58-6" stroke="#ff6fa8" strokeWidth="1.2" opacity=".6"/>
      <path d="M-88-160H88L96-138H-96Z" fill="#2a0717"/>
      <path d="M-96-138H96V-123Q96-119 92-119H-92Q-96-119-96-123Z" fill="#a3164f"/>
      <path d="M-88-160H88" stroke="#ff9cc4" strokeWidth="2"/>
      <path d="M-86-157L-93-141h6.2L-80.8-157z" fill="#ffe3ee"/>
      <path d="M-79.0-157L-85.5-141h6.2L-73.8-157z" fill="#ffe3ee"/>
      <path d="M-72.1-157L-78-141h6.2L-66.8-157z" fill="#ffe3ee"/>
      <path d="M-65.1-157L-70.5-141h6.2L-59.9-157z" fill="#ffe3ee"/>
      <path d="M-58.2-157L-63-141h6.2L-53-157z" fill="#ffe3ee"/>
      <path d="M-51.2-157L-55.5-141h6.2L-46.0-157z" fill="#ffe3ee"/>
      <path d="M-44.3-157L-48-141h6.2L-39.0-157z" fill="#ffe3ee"/>
      <path d="M-37.3-157L-40.5-141h6.2L-32.1-157z" fill="#ffe3ee"/>
      <path d="M-30.4-157L-33-141h6.2L-25.1-157z" fill="#ffe3ee"/>
      <path d="M-23.4-157L-25.5-141h6.2L-18.2-157z" fill="#ffe3ee"/>
      <path d="M-16.5-157L-18-141h6.2L-11.2-157z" fill="#ffe3ee"/>
      <path d="M-9.5-157L-10.5-141h6.2L-4.3-157z" fill="#ffe3ee"/>
      <path d="M-2.5-157L-3-141h6.2L2.6-157z" fill="#ffe3ee"/>
      <path d="M4.3-157L4.5-141h6.2L9.5-157z" fill="#ffe3ee"/>
      <path d="M11.2-157L12-141h6.2L16.5-157z" fill="#ffe3ee"/>
      <path d="M18.2-157L19.5-141h6.2L23.4-157z" fill="#ffe3ee"/>
      <path d="M25.2-157L27-141h6.2L30.4-157z" fill="#ffe3ee"/>
      <path d="M32.1-157L34.5-141h6.2L37.3-157z" fill="#ffe3ee"/>
      <path d="M39.1-157L42-141h6.2L44.3-157z" fill="#ffe3ee"/>
      <path d="M46.0-157L49.5-141h6.2L51.2-157z" fill="#ffe3ee"/>
      <path d="M53-157L57-141h6.2L58.2-157z" fill="#ffe3ee"/>
      <path d="M59.9-157L64.5-141h6.2L65.1-157z" fill="#ffe3ee"/>
      <path d="M66.9-157L72-141h6.2L72.1-157z" fill="#ffe3ee"/>
      <path d="M73.8-157L79.5-141h6.2L79.0-157z" fill="#ffe3ee"/>
      <path d="M80.8-157L87-141h6.2L86.0-157z" fill="#ffe3ee"/>
      <path d="M-80.8-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-73.8-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-59.9-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-53-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-46.0-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-32.1-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-25.1-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-11.2-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-4.3-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M2.6-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M16.5-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M23.4-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M37.3-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M44.3-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M51.2-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M65.1-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M72.1-157l-1.5 9h3.8l.7-9z" fill="#1c0310"/>
      <path d="M-56-128H-18M0-128H10M20-128H30" stroke="#ffc4dc" strokeWidth="3"/>
      <g fill="var(--c)" transform="translate(-1.6 -2)">
      <use href="#keyboard-front"/>
      </g>
      <g fill="#05050a">
      <use href="#keyboard-front"/>
      </g>
      <rect className="hit" x="-75" y="-320" width="150" height="320" fill="transparent" />
    </>
  ),
  bass: (
    <>
      <ellipse cy="4" rx="115" ry="16" fill="var(--c)" opacity=".4" filter="url(#soft)"/>
      <g className="halo" fill="var(--c)" filter="url(#glow)">
      <use href="#bass-body"/>
      <use href="#bass-front"/>
      </g>
      <g fill="var(--c)" transform="translate(-2.2 -2.4)">
      <use href="#bass-body"/>
      </g>
      <g fill="#fff" opacity=".55" transform="translate(1.6 -1.6)">
      <use href="#bass-body"/>
      </g>
      <g fill="#05050a">
      <use href="#bass-body"/>
      </g>
      <g transform="translate(8 -180) rotate(56) scale(.76)">
      <path d="M-5 -142H-16" stroke="#0c0620" strokeWidth="3"/>
      <path d="M-15 -142q-2-6-8-5q-3 5 0 10q6 1 8-5z" fill="#0c0620"/>
      <path d="M-5 -130H-16" stroke="#0c0620" strokeWidth="3"/>
      <path d="M-15 -130q-2-6-8-5q-3 5 0 10q6 1 8-5z" fill="#0c0620"/>
      <path d="M-5 -118H-16" stroke="#0c0620" strokeWidth="3"/>
      <path d="M-15 -118q-2-6-8-5q-3 5 0 10q6 1 8-5z" fill="#0c0620"/>
      <path d="M-5 -106H-16" stroke="#0c0620" strokeWidth="3"/>
      <path d="M-15 -106q-2-6-8-5q-3 5 0 10q6 1 8-5z" fill="#0c0620"/>
      <path d="M-6-92L-9-102V-146Q-8-156 3-155Q14-152 12-142Q10-134 11-124Q12-108 6-92z" fill="#5a2bc0"/>
      <circle cx="-2" cy="-142" r="2.6" fill="#fff"/>
      <circle cx="-2" cy="-130" r="2.6" fill="#fff"/>
      <circle cx="-2" cy="-118" r="2.6" fill="#fff"/>
      <circle cx="-2" cy="-106" r="2.6" fill="#fff"/>
      <path d="M-9 2C-13-16-21-36-33-35C-46-33-40-8-36 7C-34 20-43 34-45 52C-47 79-26 95 0 93C28 93 45 78 43 57C41 41 31 35 31 21C31 11 41 2 37-9C33-19 19-15 9 2Z" fill="#0c0620"/>
      <path d="M-7 6C-12-12-21-32-32-31C-41-29-36-7-32 8C-30 22-39 36-41 53C-43 75-24 90 0 89C25 89 41 75 39 57C37 43 27 36 27 21C27 9 37 1 33-7C29-15 18-9 8 6Z" fill="#5a2bc0"/>
      <path d="M-32-26C-37-22-32-5-29 9C-27 24-36 38-37 54C-38 70-28 80-16 84" fill="none" stroke="#a274ff" strokeWidth="5" strokeLinecap="round"/>
      <path d="M-31-22C-33-15-30-4-28 6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M-12 4L8 2Q20-10 27-6Q29 0 23 10Q20 22 26 34Q36 46 34 60Q28 72 18 62L12 44L-16 40Q-24 22-12 4Z" fill="#fff"/>
      <rect x="-5.5" y="-94" width="11" height="104" fill="#0c0620"/>
      <path d="M-5.5 -83H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -71H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -60H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -50H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -40H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -31H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -23H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -15H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -8H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <path d="M-5.5 -2H5.5" stroke="#d9c6ff" strokeWidth="1.3"/>
      <circle cy="-65" r="1.9" fill="#fff"/>
      <circle cy="-45" r="1.9" fill="#fff"/>
      <circle cy="-27" r="1.9" fill="#fff"/>
      <circle cy="-11" r="1.9" fill="#fff"/>
      <rect x="-13" y="20" width="15" height="9" rx="2" fill="#0c0620"/>
      <rect x="-1" y="30" width="15" height="9" rx="2" fill="#0c0620"/>
      <rect x="-14" y="48" width="28" height="8" rx="2" fill="#0c0620"/>
      <rect x="-12" y="68" width="24" height="12" rx="2" fill="#fff"/>
      <path d="M-8 72H8" stroke="#0c0620" strokeWidth="4" strokeDasharray="2.6 1.8"/>
      <circle cx="25" cy="50" r="3.8" fill="#0c0620"/>
      <circle cx="28" cy="61" r="3.8" fill="#0c0620"/>
      <path d="M-3.6-94V72M-1.2-94V72M1.2-94V72M3.6-94V72" stroke="#d9c6ff" strokeWidth="1.1"/>
      </g>
      <g fill="var(--c)" transform="translate(-1.6 -2)">
      <use href="#bass-front"/>
      </g>
      <g fill="#05050a">
      <use href="#bass-front"/>
      </g>
      <rect className="hit" x="-75" y="-320" width="150" height="320" fill="transparent" />
    </>
  ),
  guitar: (
    <>
      <ellipse cy="4" rx="115" ry="16" fill="var(--c)" opacity=".4" filter="url(#soft)"/>
      <g className="halo" fill="var(--c)" filter="url(#glow)">
      <use href="#guitar-body"/>
      <use href="#guitar-front"/>
      </g>
      <g fill="var(--c)" transform="translate(-2.2 -2.4)">
      <use href="#guitar-body"/>
      </g>
      <g fill="#fff" opacity=".55" transform="translate(1.6 -1.6)">
      <use href="#guitar-body"/>
      </g>
      <g fill="#05050a">
      <use href="#guitar-body"/>
      </g>
      <g transform="translate(10 -186) rotate(64) scale(.72)">
      <path d="M-15 -121H15" stroke="#050a1c" strokeWidth="2.4"/>
      <rect x="-21" y="-124" width="8" height="6" rx="2.6" fill="#050a1c"/>
      <rect x="13" y="-124" width="8" height="6" rx="2.6" fill="#050a1c"/>
      <path d="M-15 -111H15" stroke="#050a1c" strokeWidth="2.4"/>
      <rect x="-21" y="-114" width="8" height="6" rx="2.6" fill="#050a1c"/>
      <rect x="13" y="-114" width="8" height="6" rx="2.6" fill="#050a1c"/>
      <path d="M-15 -101H15" stroke="#050a1c" strokeWidth="2.4"/>
      <rect x="-21" y="-104" width="8" height="6" rx="2.6" fill="#050a1c"/>
      <rect x="13" y="-104" width="8" height="6" rx="2.6" fill="#050a1c"/>
      <path d="M-7-88L-12-98L-10-126L0-140L10-126L12-98L7-88z" fill="#1b49b8"/>
      <path d="M0-140L10-126L12-98L7-88H0z" fill="#050a1c"/>
      <path d="M-14-12Q0-20 14-12L62 82Q68 96 55 100L42 103Q34 104 30 97L5 52Q0 45-5 52L-30 97Q-34 104-42 103L-55 100Q-68 96-62 82Z" fill="#050a1c"/>
      <path d="M-11-9Q0-15 11-9L58 83Q62 92 53 95L43 98Q36 99 33 93L6 45Q0 37-6 45L-33 93Q-36 99-43 98L-53 95Q-62 92-58 83Z" fill="#1b49b8"/>
      <path d="M-11-9Q-6-12 0-12V41Q-4 41-6 45L-33 93Q-36 99-43 98L-53 95Q-62 92-58 83Z" fill="#4d8dff"/>
      <path d="M-13 2L-52 82" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85"/>
      <path d="M9-6L40 58Q44 70 36 72L9 30Z" fill="#fff"/>
      <rect x="-7" y="-90" width="14" height="88" fill="#050a1c"/>
      <path d="M-7 -80H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M-7 -69H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M-7 -59H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M-7 -50H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M-7 -41H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M-7 -33H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M-7 -26H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M-7 -19H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M-7 -13H7" stroke="#a9c8ff" strokeWidth="1.3"/>
      <path d="M0 -67l3.4 3-3.4 3-3.4-3z" fill="#fff"/>
      <path d="M0 -48.5l3.4 3-3.4 3-3.4-3z" fill="#fff"/>
      <path d="M0 -32.5l3.4 3-3.4 3-3.4-3z" fill="#fff"/>
      <rect x="-12" y="2" width="24" height="11" rx="2" fill="#050a1c"/>
      <path d="M-9 5.5H9" stroke="#a9c8ff" strokeWidth="2" strokeDasharray="1.6 1.9"/>
      <rect x="-12" y="19" width="24" height="11" rx="2" fill="#050a1c"/>
      <path d="M-9 22.5H9" stroke="#a9c8ff" strokeWidth="2" strokeDasharray="1.6 1.9"/>
      <rect x="-11" y="33" width="22" height="5" rx="2" fill="#fff"/>
      <circle cx="26" cy="46" r="3.6" fill="#050a1c"/>
      <circle cx="32" cy="58" r="3.6" fill="#050a1c"/>
      <path d="M-4.5-90V35M-2.7-90V35M-.9-90V35M.9-90V35M2.7-90V35M4.5-90V35" stroke="#fff" strokeWidth=".7"/>
      </g>
      <g fill="var(--c)" transform="translate(-1.6 -2)">
      <use href="#guitar-front"/>
      </g>
      <g fill="#05050a">
      <use href="#guitar-front"/>
      </g>
      <g fill="none" stroke="var(--c)" strokeWidth="1.3" strokeLinecap="round" opacity=".75">
      <path d="M10-295C-4-286-4-262-8-240C-9-226-5-214-7-204M14-295C6-280 6-256 4-236C3-222 6-210 7-202M19-294C20-276 16-252 17-232C18-222 21-214 23-206M24-290C30-274 28-254 31-238M4-296C-10-284-18-262-36-258C-48-256-58-262-66-266M-4-282C-16-256-36-246-62-246M-10-262C-22-238-40-226-62-226"/>
      </g>
      <rect className="hit" x="-75" y="-320" width="150" height="320" fill="transparent" />
    </>
  ),
  vocal: (
    <>
      <ellipse cy="4" rx="115" ry="16" fill="var(--c)" opacity=".4" filter="url(#soft)"/>
      <g className="halo" fill="var(--c)" filter="url(#glow)">
      <use href="#vocal-body"/>
      <use href="#vocal-front"/>
      </g>
      <g fill="var(--c)" transform="translate(-2.2 -2.4)">
      <use href="#vocal-body"/>
      <use href="#vocal-front"/>
      </g>
      <g fill="#fff" opacity=".55" transform="translate(1.6 -1.6)">
      <use href="#vocal-body"/>
      <use href="#vocal-front"/>
      </g>
      <g fill="#05050a">
      <use href="#vocal-body"/>
      <use href="#vocal-front"/>
      </g>
      <g transform="translate(-27 -277) rotate(-122) scale(.16)">
      <path d="M-15 26L-9 110q9 6 18 0L15 26z" fill="#15120a"/>
      <circle r="33" fill="#ffe9ad"/>
      <rect x="-20" y="25" width="40" height="11" rx="5" fill="#8a6517"/>
      </g>
      <rect className="hit" x="-75" y="-320" width="150" height="320" fill="transparent" />
    </>
  ),
};

export default function ConcertStage() {
  return (
    <div className="concert">
      <img src="/stage.svg" alt="" />
      <svg {...VIEW}>
        <defs>
          <filter id="glow" x="-50%" y="-30%" width="200%" height="160%"><feGaussianBlur stdDeviation="13" /></filter>
          <filter id="soft" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="5" /></filter>
      <g id="drum-body">
      <path d="M-7 -229Q-18 -227 -31 -221Q-35 -212 -29 -196Q-18.4 -180.2 -17.4 -164.2Q-21 -144 -23 -126L23 -126Q21 -144 17.4 -164.2Q18.4 -180.2 29 -196Q35 -212 31 -221Q18 -227 7 -229Z"/>
      <path d="M7.0 -221.2L8.0 -239.3A6 6 0 0 0 -4.0 -240.7L-7.0 -222.8A7 7 0 0 0 7.0 -221.2Z"/>
      <circle cx="0.0" cy="-222.0" r="7"/>
      <circle cx="2.0" cy="-240.0" r="6"/>
      <path d="M-23.6 -220.9L-59.5 -233.9A6.4 6.4 0 0 0 -64.5 -222.1L-30.4 -205.1A8.6 8.6 0 0 0 -23.6 -220.9Z"/>
      <circle cx="-27.0" cy="-213.0" r="8.6"/>
      <circle cx="-62.0" cy="-228.0" r="6.4"/>
      <path d="M-55.5 -227.2L-51.6 -275.5A4.4 4.4 0 0 0 -60.4 -276.5L-68.5 -228.8A6.6 6.6 0 0 0 -55.5 -227.2Z"/>
      <circle cx="-62.0" cy="-228.0" r="6.6"/>
      <circle cx="-56.0" cy="-276.0" r="4.4"/>
      <circle cx="-56" cy="-276" r="6.2"/>
      <path d="M27.7 -204.4L64.5 -209.6A6.4 6.4 0 0 0 63.5 -222.4L26.3 -221.6A8.6 8.6 0 0 0 27.7 -204.4Z"/>
      <circle cx="27.0" cy="-213.0" r="8.6"/>
      <circle cx="64.0" cy="-216.0" r="6.4"/>
      <path d="M70.6 -216.0L68.4 -258.0A4.4 4.4 0 0 0 59.6 -258.0L57.4 -216.0A6.6 6.6 0 0 0 70.6 -216.0Z"/>
      <circle cx="64.0" cy="-216.0" r="6.6"/>
      <circle cx="64.0" cy="-258.0" r="4.4"/>
      <circle cx="64" cy="-258" r="6.2"/>
      <g transform="translate(3 -254) rotate(8) scale(.84)">
      <path d="M-13-6Q-14-22 0-22Q14-22 13-6Q13 6 7 15Q0 21-7 15Q-13 6-13-6Z"/>
      <path d="M-16-6Q-16-26 0-26Q16-26 16-6L-28-3Q-31-8-24-9Z"/>
      <path d="M8-4Q18 4 17 16L9 14Z"/>
      </g>
      </g>
      <g id="drum-front">
      <path d="M-58-272L-22-330" stroke="#e8ffe9" strokeWidth="2.8" strokeLinecap="round"/>
      <path d="M62-254L110-290" stroke="#e8ffe9" strokeWidth="2.8" strokeLinecap="round"/>
      </g>
      <g id="keyboard-body">
      <path d="M-22.4 -167.5L-25.1 -91.0A9.2 9.2 0 0 0 -6.9 -89.0L6.4 -164.5A14.5 14.5 0 0 0 -22.4 -167.5Z"/>
      <circle cx="-8.0" cy="-166.0" r="14.5"/>
      <circle cx="-16.0" cy="-90.0" r="9.2"/>
      <path d="M-25.2 -90.9L-30.6 -10.7A6.6 6.6 0 0 0 -17.4 -9.3L-6.8 -89.1A9.2 9.2 0 0 0 -25.2 -90.9Z"/>
      <circle cx="-16.0" cy="-90.0" r="9.2"/>
      <circle cx="-24.0" cy="-10.0" r="6.6"/>
      <path d="M-31 -22L-17 -22L-16 -12L-16 -4q2 5-3 5H-44q-5 0-3-5L-32 -12z"/>
      <path d="M-5.4 -164.7L6.8 -89.2A9.2 9.2 0 0 0 25.2 -90.8L23.4 -167.3A14.5 14.5 0 0 0 -5.4 -164.7Z"/>
      <circle cx="9.0" cy="-166.0" r="14.5"/>
      <circle cx="16.0" cy="-90.0" r="9.2"/>
      <path d="M6.9 -88.9L19.5 -9.2A6.6 6.6 0 0 0 32.5 -10.8L25.1 -91.1A9.2 9.2 0 0 0 6.9 -88.9Z"/>
      <circle cx="16.0" cy="-90.0" r="9.2"/>
      <circle cx="26.0" cy="-10.0" r="6.6"/>
      <path d="M19 -22L33 -22L35 -12L49 -4q2 5-3 5H18q-5 0-3-5L18 -12z"/>
      <path d="M-6 -257Q-16 -255 -29 -249Q-33 -240 -27 -224Q-15.8 -214.6 -14.8 -198.6Q-18 -182 -20 -164L21 -164Q19 -182 15.4 -199.3Q16.4 -215.3 27 -226Q33 -242 29 -251Q16 -257 8 -257Z"/>
      <path d="M7.6 -247.8L12.7 -266.1A6 6 0 0 0 1.3 -269.9L-5.6 -252.2A7 7 0 0 0 7.6 -247.8Z"/>
      <circle cx="1.0" cy="-250.0" r="7"/>
      <circle cx="7.0" cy="-268.0" r="6"/>
      <g transform="translate(9 -281) rotate(13) scale(.84)">
      <path d="M-13-6Q-14-22 0-22Q14-22 13-6Q13 6 7 15Q0 21-7 15Q-13 6-13-6Z"/>
      <circle cx="5" cy="-31" r="9"/>
      <path d="M-16 0Q-19-25 0-26Q19-25 16 0L13 18L10-6L-11-8Z"/>
      </g>
      </g>
      <g id="keyboard-front">
      <path d="M-32.1 -245.8L-55.3 -207.6A6.4 6.4 0 0 0 -44.7 -200.4L-17.9 -236.2A8.6 8.6 0 0 0 -32.1 -245.8Z"/>
      <circle cx="-25.0" cy="-241.0" r="8.6"/>
      <circle cx="-50.0" cy="-204.0" r="6.4"/>
      <path d="M-56.3 -202.1L-40.2 -155.7A4.4 4.4 0 0 0 -31.8 -158.3L-43.7 -205.9A6.6 6.6 0 0 0 -56.3 -202.1Z"/>
      <circle cx="-50.0" cy="-204.0" r="6.6"/>
      <circle cx="-36.0" cy="-157.0" r="4.4"/>
      <circle cx="-36" cy="-157" r="6.2"/>
      <path d="M18.1 -237.9L46.8 -202.2A6.4 6.4 0 0 0 57.2 -209.8L31.9 -248.1A8.6 8.6 0 0 0 18.1 -237.9Z"/>
      <circle cx="25.0" cy="-243.0" r="8.6"/>
      <circle cx="52.0" cy="-206.0" r="6.4"/>
      <path d="M45.8 -208.3L29.9 -158.5A4.4 4.4 0 0 0 38.1 -155.5L58.2 -203.7A6.6 6.6 0 0 0 45.8 -208.3Z"/>
      <circle cx="52.0" cy="-206.0" r="6.6"/>
      <circle cx="34.0" cy="-157.0" r="4.4"/>
      <circle cx="34" cy="-157" r="6.2"/>
      </g>
      <g id="bass-body">
      <path d="M-23.4 -170.1L-29.1 -93.3A9.2 9.2 0 0 0 -10.9 -90.7L5.4 -165.9A14.5 14.5 0 0 0 -23.4 -170.1Z"/>
      <circle cx="-9.0" cy="-168.0" r="14.5"/>
      <circle cx="-20.0" cy="-92.0" r="9.2"/>
      <path d="M-29.1 -93.5L-40.5 -11.1A6.6 6.6 0 0 0 -27.5 -8.9L-10.9 -90.5A9.2 9.2 0 0 0 -29.1 -93.5Z"/>
      <circle cx="-20.0" cy="-92.0" r="9.2"/>
      <circle cx="-34.0" cy="-10.0" r="6.6"/>
      <path d="M-41 -22L-27 -22L-26 -12L-26 -4q2 5-3 5H-54q-5 0-3-5L-42 -12z"/>
      <path d="M-4.0 -164.2L21.1 -91.6A9.2 9.2 0 0 0 38.9 -96.4L24.0 -171.8A14.5 14.5 0 0 0 -4.0 -164.2Z"/>
      <circle cx="10.0" cy="-168.0" r="14.5"/>
      <circle cx="30.0" cy="-94.0" r="9.2"/>
      <path d="M20.8 -93.3L29.4 -9.5A6.6 6.6 0 0 0 42.6 -10.5L39.2 -94.7A9.2 9.2 0 0 0 20.8 -93.3Z"/>
      <circle cx="30.0" cy="-94.0" r="9.2"/>
      <circle cx="36.0" cy="-10.0" r="6.6"/>
      <path d="M29 -22L43 -22L45 -12L59 -4q2 5-3 5H28q-5 0-3-5L28 -12z"/>
      <path d="M-7 -260Q-17 -259 -30 -253Q-34 -244 -28 -228Q-16.8 -217.3 -15.8 -201.3Q-19 -184 -23 -164L24 -164Q20 -184 16.4 -200.6Q17.4 -216.6 28 -226Q34 -242 30 -251Q17 -257 7 -260Z"/>
      <path d="M6.8 -254.4L1.9 -273.2A6 6 0 0 0 -9.9 -270.8L-6.8 -251.6A7 7 0 0 0 6.8 -254.4Z"/>
      <circle cx="0.0" cy="-253.0" r="7"/>
      <circle cx="-4.0" cy="-272.0" r="6"/>
      <g transform="translate(-6 -286) rotate(-8) scale(.84)">
      <path d="M-13-6Q-14-22 0-22Q14-22 13-6Q13 6 7 15Q0 21-7 15Q-13 6-13-6Z"/>
      <path d="M-15-4Q-18-27 0-27Q20-27 19-4L22 20Q14 26 9 20L10-4L-9-10L-11 18Q-18 24-22 16Z"/>
      </g>
      </g>
      <g id="bass-front">
      <path d="M-33.2 -249.7L-59.4 -205.5A6.4 6.4 0 0 0 -48.6 -198.5L-18.8 -240.3A8.6 8.6 0 0 0 -33.2 -249.7Z"/>
      <circle cx="-26.0" cy="-245.0" r="8.6"/>
      <circle cx="-54.0" cy="-202.0" r="6.4"/>
      <path d="M-58.2 -196.9L-14.8 -164.6A4.4 4.4 0 0 0 -9.2 -171.4L-49.8 -207.1A6.6 6.6 0 0 0 -58.2 -196.9Z"/>
      <circle cx="-54.0" cy="-202.0" r="6.6"/>
      <circle cx="-12.0" cy="-168.0" r="4.4"/>
      <circle cx="-12" cy="-168" r="6.2"/>
      <path d="M19.8 -237.0L55.4 -203.5A6.4 6.4 0 0 0 64.6 -212.5L32.2 -249.0A8.6 8.6 0 0 0 19.8 -237.0Z"/>
      <circle cx="26.0" cy="-243.0" r="8.6"/>
      <circle cx="60.0" cy="-208.0" r="6.4"/>
      <path d="M66.5 -206.7L66.3 -217.1A4.4 4.4 0 0 0 57.7 -218.9L53.5 -209.3A6.6 6.6 0 0 0 66.5 -206.7Z"/>
      <circle cx="60.0" cy="-208.0" r="6.6"/>
      <circle cx="62.0" cy="-218.0" r="4.4"/>
      <circle cx="62" cy="-218" r="6.2"/>
      </g>
      <g id="guitar-body">
      <path d="M-23.2 -170.0L-50.4 -97.8A9.2 9.2 0 0 0 -33.6 -90.2L3.2 -158.0A14.5 14.5 0 0 0 -23.2 -170.0Z"/>
      <circle cx="-10.0" cy="-164.0" r="14.5"/>
      <circle cx="-42.0" cy="-94.0" r="9.2"/>
      <path d="M-51.1 -95.1L-61.5 -11.1A9.6 9.6 0 0 0 -42.5 -8.9L-32.9 -92.9A9.2 9.2 0 0 0 -51.1 -95.1Z"/>
      <circle cx="-42.0" cy="-94.0" r="9.2"/>
      <circle cx="-52.0" cy="-10.0" r="9.6"/>
      <path d="M-62 -22L-42 -22L-44 -12L-44 -4q2 5-3 5H-72q-5 0-3-5L-60 -12z"/>
      <path d="M-2.6 -156.9L38.0 -95.5A9.2 9.2 0 0 0 54.0 -104.5L22.6 -171.1A14.5 14.5 0 0 0 -2.6 -156.9Z"/>
      <circle cx="10.0" cy="-164.0" r="14.5"/>
      <circle cx="46.0" cy="-100.0" r="9.2"/>
      <path d="M37.3 -97.1L66.9 -7.0A9.6 9.6 0 0 0 85.1 -13.0L54.7 -102.9A9.2 9.2 0 0 0 37.3 -97.1Z"/>
      <circle cx="46.0" cy="-100.0" r="9.2"/>
      <circle cx="76.0" cy="-10.0" r="9.6"/>
      <path d="M66 -22L86 -22L85 -12L99 -4q2 5-3 5H68q-5 0-3-5L68 -12z"/>
      <path d="M-4 -256Q-18 -253 -31 -247Q-35 -238 -29 -222Q-17.8 -212.6 -16.8 -196.6Q-20 -180 -22 -162L22 -162Q20 -180 16.4 -198.8Q17.4 -214.8 28 -228Q34 -244 30 -253Q17 -259 10 -256Z"/>
      <path d="M9.2 -245.7L17.3 -263.2A6 6 0 0 0 6.7 -268.8L-3.2 -252.3A7 7 0 0 0 9.2 -245.7Z"/>
      <circle cx="3.0" cy="-249.0" r="7"/>
      <circle cx="12.0" cy="-266.0" r="6"/>
      <g transform="translate(16 -278) rotate(22) scale(.84)">
      <path d="M-13-6Q-14-22 0-22Q14-22 13-6Q13 6 7 15Q0 21-7 15Q-13 6-13-6Z"/>
      </g>
      <path d="M14-300C-4-304-14-292-18-276C-26-262-44-262-62-276C-56-262-50-256-42-253C-54-250-68-252-80-258C-70-242-56-236-44-236C-54-230-64-228-76-230C-62-216-44-214-32-220C-36-208-44-200-52-196C-34-194-18-204-10-220L0-240L30-262C34-280 32-298 14-300Z"/>
      </g>
      <g id="guitar-front">
      <path d="M-33.8 -245.2L-61.1 -205.9A6.4 6.4 0 0 0 -50.9 -198.1L-20.2 -234.8A8.6 8.6 0 0 0 -33.8 -245.2Z"/>
      <circle cx="-27.0" cy="-240.0" r="8.6"/>
      <circle cx="-56.0" cy="-202.0" r="6.4"/>
      <path d="M-59.2 -196.2L-14.1 -174.1A4.4 4.4 0 0 0 -9.9 -181.9L-52.8 -207.8A6.6 6.6 0 0 0 -59.2 -196.2Z"/>
      <circle cx="-56.0" cy="-202.0" r="6.6"/>
      <circle cx="-12.0" cy="-178.0" r="4.4"/>
      <circle cx="-12" cy="-178" r="6.2"/>
      <path d="M19.0 -240.0L52.8 -196.3A6.4 6.4 0 0 0 63.2 -203.7L33.0 -250.0A8.6 8.6 0 0 0 19.0 -240.0Z"/>
      <circle cx="26.0" cy="-245.0" r="8.6"/>
      <circle cx="58.0" cy="-200.0" r="6.4"/>
      <path d="M64.2 -197.6L67.1 -211.4A4.4 4.4 0 0 0 58.9 -214.6L51.8 -202.4A6.6 6.6 0 0 0 64.2 -197.6Z"/>
      <circle cx="58.0" cy="-200.0" r="6.6"/>
      <circle cx="63.0" cy="-213.0" r="4.4"/>
      <circle cx="63" cy="-213" r="6.2"/>
      <path d="M14-300C0-302-10-292-12-276C-14-258-18-240-14-222C-12-212-8-204-10-192C-2-200 0-210 1-220C4-208 8-200 6-188C14-196 16-210 15-222C19-212 24-206 24-196C31-208 30-224 28-236C33-230 37-226 39-218C43-234 38-252 35-266C34-286 28-299 14-300Z"/>
      </g>
      <g id="vocal-body">
      <path d="M-22.6 -171.0L-44.6 -95.2A9.2 9.2 0 0 0 -27.4 -88.8L4.6 -161.0A14.5 14.5 0 0 0 -22.6 -171.0Z"/>
      <circle cx="-9.0" cy="-166.0" r="14.5"/>
      <circle cx="-36.0" cy="-92.0" r="9.2"/>
      <path d="M-45.2 -92.9L-51.6 -10.7A7.6 7.6 0 0 0 -36.4 -9.3L-26.8 -91.1A9.2 9.2 0 0 0 -45.2 -92.9Z"/>
      <circle cx="-36.0" cy="-92.0" r="9.2"/>
      <circle cx="-44.0" cy="-10.0" r="7.6"/>
      <path d="M-52 -22L-36 -22L-36 -12L-36 -4q2 5-3 5H-64q-5 0-3-5L-52 -12z"/>
      <path d="M-3.5 -162.7L29.4 -92.7A9.2 9.2 0 0 0 46.6 -99.3L23.5 -173.3A14.5 14.5 0 0 0 -3.5 -162.7Z"/>
      <circle cx="10.0" cy="-168.0" r="14.5"/>
      <circle cx="38.0" cy="-96.0" r="9.2"/>
      <path d="M29.2 -93.3L56.7 -7.8A7.6 7.6 0 0 0 71.3 -12.2L46.8 -98.7A9.2 9.2 0 0 0 29.2 -93.3Z"/>
      <circle cx="38.0" cy="-96.0" r="9.2"/>
      <circle cx="64.0" cy="-10.0" r="7.6"/>
      <path d="M56 -22L72 -22L73 -12L87 -4q2 5-3 5H56q-5 0-3-5L56 -12z"/>
      <path d="M-10 -262Q-18 -259 -31 -253Q-35 -244 -29 -228Q-17.1 -216.0 -16.1 -200.0Q-19 -182 -24 -161L25 -163Q20 -184 16.4 -203.5Q17.4 -219.5 28 -234Q34 -250 30 -259Q17 -265 4 -262Z"/>
      <path d="M3.7 -256.9L-3.2 -277.6A6 6 0 0 0 -14.8 -274.4L-9.7 -253.1A7 7 0 0 0 3.7 -256.9Z"/>
      <circle cx="-3.0" cy="-255.0" r="7"/>
      <circle cx="-9.0" cy="-276.0" r="6"/>
      <path d="M34.2 -245.3L57.3 -284.5A6.4 6.4 0 0 0 46.7 -291.5L19.8 -254.7A8.6 8.6 0 0 0 34.2 -245.3Z"/>
      <circle cx="27.0" cy="-250.0" r="8.6"/>
      <circle cx="52.0" cy="-288.0" r="6.4"/>
      <path d="M58.6 -288.3L54.4 -338.2A4.4 4.4 0 0 0 45.6 -337.8L45.4 -287.7A6.6 6.6 0 0 0 58.6 -288.3Z"/>
      <circle cx="52.0" cy="-288.0" r="6.6"/>
      <circle cx="50.0" cy="-338.0" r="4.4"/>
      <circle cx="50" cy="-338" r="6.2"/>
      <path d="M43-337q-3-15 4-16l9 0q6 1 5 11l-2 8q-9 6-16-3z"/>
      <path d="M-29.6 -254.2L-60.0 -242.1A6.4 6.4 0 0 0 -56.0 -229.9L-24.4 -237.8A8.6 8.6 0 0 0 -29.6 -254.2Z"/>
      <circle cx="-27.0" cy="-246.0" r="8.6"/>
      <circle cx="-58.0" cy="-236.0" r="6.4"/>
      <path d="M-52.8 -231.9L-29.5 -265.3A4.4 4.4 0 0 0 -36.5 -270.7L-63.2 -240.1A6.6 6.6 0 0 0 -52.8 -231.9Z"/>
      <circle cx="-58.0" cy="-236.0" r="6.6"/>
      <circle cx="-33.0" cy="-268.0" r="4.4"/>
      <circle cx="-33" cy="-268" r="6.2"/>
      <g transform="translate(-12 -290) rotate(-17) scale(.84)">
      <path d="M-13-6Q-14-22 0-22Q14-22 13-6Q13 6 7 15Q0 21-7 15Q-13 6-13-6Z"/>
      <path d="M-17 2Q-22-18-10-25L-6-31L0-27L7-33L10-26Q22-20 17 2L13-6L-13-6Z"/>
      </g>
      </g>
      <g id="vocal-front">
      </g>
        </defs>
        {ORDER.map((code) => <g key={code} className={`member ${code}`}>{MEMBERS[code]}</g>)}
      </svg>
      <img src="/crowd.svg" alt="" />
      <svg {...VIEW}>
        {ORDER.map((code) => (
          <g key={code} className={`member-label ${code}`}>
            <rect x="-42" y="20" width="84" height="32" rx="16" />
            <text y="42">{sessionLabel(code)}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
