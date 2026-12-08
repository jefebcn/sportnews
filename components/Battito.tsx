/**
 * Il battito di Titan Pulse, nell'intestazione tra il logo e il menu (Alex, 08/12).
 * Un puntino rosso corre come su un elettrocardiogramma e lascia la sua linea: tre picchi, il primo medio-alto,
 * il secondo il più alto, il terzo il più basso, come le tre torri di San Marino. Poi la traccia sfuma e riparte.
 * Solo SVG (animazioni SMIL), niente JavaScript. Con «riduci movimento» resta la linea ferma, senza puntino.
 */

// linea di base a y=28; ogni picco: piccola discesa, salita, cima piatta (la torre), discesa sotto la linea, ritorno
const TRACCIA =
  'M0 28 H76 L79 31 L84 11 H86 L91 34 L94 28 ' + // prima torre, medio-alta
  'H110 L113 31 L118 3 H120 L125 36 L128 28 ' + // seconda torre, la più alta
  'H144 L147 31 L152 17 H154 L159 33 L162 28 H240'; // terza torre, la più bassa

const DURATA = '3.6s';
const ROSSO = '#ff3b4a';

export function Battito() {
  return (
    <div aria-hidden className="pointer-events-none mx-2 hidden min-w-0 max-w-[300px] flex-1 justify-center min-[380px]:flex">
      <svg viewBox="0 0 240 40" className="battito h-9 w-full overflow-visible sm:h-10" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id="battito-alone" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.6" result="sfocato" />
            <feMerge>
              <feMergeNode in="sfocato" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* la linea del monitor, appena visibile */}
        <path d={TRACCIA} fill="none" stroke="white" strokeOpacity="0.08" strokeWidth="1.5" strokeLinejoin="round" />
        {/* la scia rossa che il puntino disegna */}
        <path
          id="battito-traccia"
          className="battito-scia"
          d={TRACCIA}
          pathLength={1}
          fill="none"
          stroke={ROSSO}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="1 1"
          strokeDashoffset="1"
          filter="url(#battito-alone)"
        >
          <animate attributeName="stroke-dashoffset" values="1;0;0" keyTimes="0;0.8;1" dur={DURATA} repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.8;1" dur={DURATA} repeatCount="indefinite" />
        </path>
        {/* il puntino */}
        <g className="battito-punto">
          <circle r="3" fill={ROSSO} filter="url(#battito-alone)">
            <animateMotion dur={DURATA} repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear">
              <mpath href="#battito-traccia" />
            </animateMotion>
            <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.8;1" dur={DURATA} repeatCount="indefinite" />
          </circle>
        </g>
      </svg>
    </div>
  );
}
