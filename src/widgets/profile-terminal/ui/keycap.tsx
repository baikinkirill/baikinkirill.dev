const cap = 'M60.5 19.8 Q100 18.4 139.5 19.8 C150 20.2 155.2 25.8 156.5 36 L162 96.5 C163.2 110 157.5 116.8 145 117.6 Q100 119.9 55 117.6 C42.5 116.8 36.8 110 38 96.5 L43.5 36 C44.8 25.8 50 20.2 60.5 19.8 Z';
const base = 'M43.6 33 Q46 20 60 19.9 Q100 18 140 19.9 Q153.5 20 156.4 33 Q164.6 69.8 173.5 122.6 C176.8 142 170.8 150.7 154 151.7 Q100 154.7 46 151.7 C29.2 150.7 23.2 142 26.5 122.6 Q35.4 69.8 43.6 33 Z';
const apron = 'M38.8 102 C39.9 112.6 44.6 115 56.3 116 Q100 118.8 143.7 116 C155.4 115 160.1 112.6 161.2 102 L172.3 136 Q172 149.4 154 150.6 Q100 153.7 46 150.6 Q28 149.4 27.7 136 Z';

type RampProps = {
  id: string;
  stops: readonly [offset: number, tone: string, opacity?: number][];
  x1?: string;
  x2?: string;
  y2?: string;
};

function Ramp({id, stops, x1='0%', x2='100%', y2='0%'}: RampProps) {
  return <linearGradient id={id} x1={x1} x2={x2} y1="0%" y2={y2}>
    {stops.map(([offset,tone,opacity=1])=>
      <stop key={offset} offset={offset} stopColor={'var(--key-'+tone+')'} stopOpacity={opacity}/>)}
  </linearGradient>;
}

export function Keycap() {
  return <svg className="keycap" width="200" height="180" viewBox="0 0 200 180"
    xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <defs>
      <Ramp id="sides" stops={[[0,'side'],[.04,'edge'],[.095,'edge-soft'],[.18,'wall'],[.68,'wall'],[.88,'shade'],[.957,'wall'],[1,'side']]}/>
      <Ramp id="apron" x2="0%" y2="100%" stops={[[0,'shade',.14],[.33,'shade',.9],[.62,'wall'],[.9,'side'],[1,'shade']]}/>
      <Ramp id="face" x1="20%" x2="56%" y2="100%" stops={[[0,'face-lit'],[.24,'face'],[.77,'face-deep'],[1,'face-low']]}/>
      <Ramp id="edge-shine" x1="39%" x2="54%" y2="100%" stops={[[0,'glint',.98],[.08,'edge-highlight',.85],[.38,'edge-highlight',.43],[.67,'edge-highlight',.27],[1,'edge',.8]]}/>
      <Ramp id="front-light" stops={[[0,'edge-soft',.48],[.08,'edge-soft',.03],[.72,'edge-soft',0],[.96,'shade',.38],[1,'edge-soft',.02]]}/>
      <radialGradient id="dish" cx="70%" cy="59%" r="66%">
        <stop offset="0" stopColor="var(--key-shade)" stopOpacity=".23"/>
        <stop offset=".76" stopColor="var(--key-shade)" stopOpacity=".04"/>
        <stop offset="1" stopColor="var(--key-edge-highlight)" stopOpacity=".13"/>
      </radialGradient>
      <filter id="light-spread" x="-60%" y="-90%" width="220%" height="300%">
        <feGaussianBlur stdDeviation="11"/>
      </filter>
      <filter id="close-shadow" x="-60%" y="-60%" width="220%" height="240%">
        <feGaussianBlur stdDeviation="3.6"/>
      </filter>
      <filter id="polymer" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".91" numOctaves="3" seed="41" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <clipPath id="housing"><path d={base}/></clipPath>
    </defs>
    <g transform="rotate(-10 100 88)">
      <g className="key-shadow" fill="var(--key-shadow)">
        <path d={base} transform="translate(2 11)" opacity=".21" filter="url(#light-spread)"/>
        <path d={base} transform="translate(0 4)" opacity=".29" filter="url(#close-shadow)"/>
      </g>
      <g className="key-housing">
      <path d={base} fill="url(#sides)" stroke="var(--key-rim)" strokeWidth=".95"/>
      <path d={apron} fill="url(#apron)"/>
      <path d={apron} fill="url(#front-light)"/>
      <path d="M27.6 138 Q29.8 149.5 47.8 150.2 Q100 152.8 152.2 150.2 Q170.2 149.5 172.4 138" stroke="var(--key-edge-soft)" strokeOpacity=".36" strokeWidth="1.15" fill="none"/>
      </g>
      <g className="key-surface">
      <path d={cap} transform="translate(0 1.8)" fill="var(--key-shade)" opacity=".84"/>
      <path d={cap} fill="url(#face)"/>
      <path d={cap} fill="url(#dish)" stroke="url(#edge-shine)" strokeWidth="1.7"/>
      <path d="M44.7 42.3 Q45.6 22 62 21.8 Q101 20.4 138 21.8 Q149 21.7 152.6 30" stroke="var(--key-glint)" strokeWidth="1.2" strokeOpacity=".34" fill="none"/>
      <g clipPath="url(#housing)" opacity=".089" style={{mixBlendMode:'soft-light'}}>
        <rect x="20" y="12" width="160" height="148" filter="url(#polymer)"/>
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10.7">
        <path d="M71.8 51.8 92.4 68.7 71.8 85.6" stroke="var(--key-shade)" opacity=".42" transform="translate(0 -1.35)"/>
        <path d="M71.8 51.8 92.4 68.7 71.8 85.6" stroke="var(--key-glyph)"/>
      </g>
      <rect x="99.3" y="79.3" width="34.4" height="10.2" rx="3.35" opacity=".42" fill="var(--key-shade)"/>
      <rect x="99.3" y="80.5" width="34.4" height="10.2" rx="3.35" fill="var(--accent)"/>
      </g>
    </g>
  </svg>;
}
