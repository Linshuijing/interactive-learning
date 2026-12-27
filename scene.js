function stage(){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 return `<svg viewBox="0 0 960 365" width="960" height="365" role="img" aria-label="港口水平试验台，木箱中心在零到十米标尺上移动" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
 <defs>
 ${[['sky','#a6d7f6','#f5fbfb'],['sea','#86c6db','#cae5ec'],['deck','#d5e2ed','#f3f7fb'],['beam','#ffda8c','#e5983e'],['board','#ebaa50','#c97a2a'],['steel','#8094a6','#33475e']].map(([id,a,b])=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
 <g id="crane" fill="#79a4be" stroke="#79a4be"><path d="M-18 0L-3-96H4L20 0M-14-25H15M-9-52H10M-5-79H6M-34-94H93" stroke-width="5" fill="none"/><path d="M-33-94L0-125 90-94M0-94V-125M71-94V-59M75-94V-59M-14-26L10-52 -5-78 4-94" fill="none" stroke-width="2"/><rect x="-34" y="-92" width="20" height="11"/><rect x="-9" y="-102" width="20" height="10"/><rect x="68" y="-60" width="10" height="5"/></g>
 <g id="crate" stroke-linejoin="round">
 <path d="M-57-104L-40-115H57L42-104Z" fill="#ffdf95" stroke="#844821" stroke-width="2"/>
 <path d="M42-104L57-115V-11L42 0Z" fill="#995020" stroke="#733b18" stroke-width="2"/>
 <path d="M46-99L54-105V-19L46-13Z" fill="#6f381d"/><path d="M46-22L54-89V-69L46-14" fill="#c57530"/>
 <rect x="-57" y="-104" width="99" height="104" rx="2" fill="#7a421d"/>
 ${repeat(5,i=>`<g transform="translate(-54 ${-101+20*i})"><rect width="93" height="19" fill="url(#board)"/><path d="M5 4Q21 8 39 5T87 6M19 13Q37 16 70 12" stroke="#ae6625" fill="none"/></g>`)}
 <path d="M-52-87L23-8H37V-19L-40-98H-52Z" fill="#e2933f" stroke="#904e22" stroke-width="2"/>
 <path d="M-49-23L21-97H35V-84L-35-9H-49Z" fill="url(#beam)" stroke="#8c461c" stroke-width="2"/>
 <path d="M-57-104H42V0H-57Z M-44-91V-13H29V-91Z" fill="url(#beam)" fill-rule="evenodd" stroke="#81421a" stroke-width="2"/>
 <path d="M-55-102H39M-43-12H28" stroke="#ffecac" stroke-width="2"/>
 ${[-51,35].map(x=>[-97,-7].map(y=>`<circle cx="${x}" cy="${y}" r="3" fill="#744021"/>`).join('')).join('')}
 <rect x="-35" y="-66" width="54" height="28" rx="4" fill="#56331f"/><text x="-8" y="-46" fill="#fff4d6" font-size="18" text-anchor="middle" font-weight="bold">2 kg</text>
 <circle cx="55" cy="-55" r="8" stroke="#354457" stroke-width="3" fill="url(#steel)"/>
 </g></defs>
 <rect width="960" height="225" fill="url(#sky)"/>
 <g fill="white" opacity=".8"><path d="M-8 103Q11 72 49 81C65 36 131 39 147 79Q177 65 197 91Q219 88 246 103Z"/><path d="M547 65Q568 44 592 50Q635 3 676 48Q711 41 741 65Z"/><path d="M332 108Q352 85 383 91Q405 69 440 97L477 108Z"/></g>
 <path d="M0 174L115 128 164 144 250 114 357 160 510 103 586 131 653 113 709 148 812 108 960 167V215H0" fill="#b0d0e2"/>
 <path d="M0 171L119 153 231 188 303 160 377 179 463 150 504 159 617 138 733 179 960 144V210H0" fill="#98bdd2"/>
 <g opacity=".84"><use xlink:href="#crane" transform="translate(863 201) scale(-1.27 1.27)"/><use xlink:href="#crane" transform="translate(934 201) scale(-.79 .79)"/><use xlink:href="#crane" transform="translate(45 201) scale(.62)"/></g>
 <path fill="#729cb6" d="M0 170H79V183H104V193H184V201H0ZM766 195V183H803V168H860V180H895V154H960V205H731V195Z"/>
 <rect y="201" width="960" height="41" fill="url(#sea)"/>
 ${repeat(42,i=>`<path d="M${i*151%960} ${204+(i*13)%32}h${10+i*19%58}" stroke="#e9faff" stroke-width="2" opacity=".65"/>`)}
 <path d="M0 238H960" stroke="#58758e" stroke-width="8"/><rect y="240" width="960" height="55" fill="url(#deck)"/>
 ${repeat(15,i=>`<path d="M${60*i+60} 240L${84*i-108} 295" stroke="#aabdcd"/>`)}
 <path d="M0 291H960" stroke="#8fa6b9" stroke-width="4"/>
 <rect y="293" width="960" height="72" fill="#203750"/>
 ${repeat(81,i=>`<path d="M${i*12} 294v${i%5?7:15}" stroke="#90aac3" stroke-width="${i%5?1:2}"/>`)}
 ${repeat(11,i=>`<text x="${180+60*i}" y="332" text-anchor="middle" fill="#f1f8ff" font-size="18">${i}</text>`)}
 <text x="831" y="332" font-size="17" fill="#b3cae0">m</text>
 <g id="trail"></g><g id="box"><path d="M-60 0L-38-16H61L102 0Z" fill="#405675" opacity=".23"/><ellipse cx="0" cy="0" rx="62" ry="5" fill="#23374d" opacity=".28"/><use xlink:href="#crate"/>
 <path d="M0 0V18" stroke="#0f8e82" stroke-width="3"/><path d="M-7 25L0 16L7 25Z" fill="#4ae6c2"/>
 <g id="vectors"></g></g></svg>`
}
