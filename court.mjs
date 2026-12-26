
// Original architectural engraving assembled from repeated masonry and fluted orders.
export function court(){
let rand=143
const R=()=>((rand=rand*16807%2147483647)/2147483647)
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const ink='#285448',paper='#faf7ed',pale='#e8ebdf',dark='#537064'
const line=(x,y,X,Y,w=.7,color=ink)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${color}" stroke-width="${w}"/>`
const box=(x,y,w,h,fill=paper,sw=.8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke-width="${sw}"/>`
const shape=(d,fill=paper,sw=1)=>`<path d="${d}" fill="${fill}" stroke-width="${sw}"/>`
const hatch='url(#hatch)',shadow='url(#cross)'
function tree(x,y,h,flip=1){
 const branch=(x,y,len,a,depth)=>{
 let X=x+Math.sin(a)*len,Y=y-Math.cos(a)*len
 if(!depth)return `<g transform="translate(${X} ${Y})"><path fill="${R()>.5?pale:hatch}" stroke-width=".55" d="M-11 1q-5-5 1-6q-1-6 5-5q4-8 7-2q5-4 6 3q8 1 3 7q3 5-5 4q-6 5-11 0z"/>${repeat(8,()=>{let u=R()*22-11,v=R()*11-9;return shape(`M${u} ${v}l2 -2l2 1`,'none',.6)})}</g>`
 return line(x,y,X,Y,depth*.73)+repeat(3,j=>branch(X,Y,len*(.59+R()*.24),a+(j-1)*.72+(R()-.5)*.5,depth-1))
 }
 return `<g transform="translate(${x} ${y}) scale(${flip*h/140} ${h/140})">${branch(0,0,48,.08,4)}</g>`
}
const column=`<g id="pillar">
${box(-23,0,46,5)}${box(-21,5,42,3,hatch)}
${shape('M-19 8 L19 8 Q14 17 14 27L-14 27 Q-14 15-19 8Z',pale)}
${repeat(7,i=>shape(`M${-13+i*4} 25q-6-10 -2-13q5 4 2 13`,i>3?hatch:paper,.7))}
${[-16,16].map(x=>`<circle cx="${x}" cy="12" r="5" fill="${paper}"/><circle cx="${x}" cy="12" r="2.5" fill="${pale}"/>`).join('')}
${box(-16,25,32,3)}${box(-15,28,30,2,hatch)}
${shape('M-14 30H14L17 159H-17Z')}
${shape('M6 30H14L17 159H8Z',hatch,.4)}
${repeat(10,i=>{let x=Math.sin((i-4.5)*.3)*13;return shape(`M${x} 32 l${x*.205} 124`,'none',i>5?1:.65)})}
${box(-18,158,36,4)}${box(-19,162,38,3,hatch)}${box(-21,165,42,5)}${box(-23,170,46,6,hatch)}</g>`
const skyline=repeat(25,i=>{
let x=i*26-3,y=130+R()*126,w=18+R()*24
return box(x,y,w,350-y,pale,.5)+box(x+3,y-7,w-6,7,pale,.4)+repeat(Math.floor(w/5),j=>line(x+j*5+2,y+4,x+j*5+2,340,.6))
})
return `<svg class="court" viewBox="0 0 660 430" aria-hidden="true" fill="none" stroke="${ink}" stroke-linejoin="round">
<defs>
<pattern id="hatch" patternUnits="userSpaceOnUse" width="3.1" height="3.1"><path d="M-1 1L1-1M0 3.1L3.1 0M2 4.2L4.2 2" stroke="${ink}" stroke-width=".6"/></pattern>
<pattern id="cross" patternUnits="userSpaceOnUse" width="3" height="3"><rect width="3" height="3" fill="#93a496" stroke="none"/><path d="M0 0L3 3M0 3L3 0" stroke="${ink}" stroke-width=".55"/></pattern>
<linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".13" stop-color="white"/><stop offset=".88" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
<mask id="edge"><rect width="660" height="430" fill="url(#fade)" stroke="none"/></mask>
${column}</defs>
<g mask="url(#edge)">
<circle cx="408" cy="203" r="176" fill="#f1e4ce" stroke="none"/>
<circle cx="408" cy="203" r="182" stroke="#cb9769" stroke-width=".7" stroke-dasharray="1 3"/>
<g opacity=".35">${repeat(40,i=>{let x=R()*620,y=50+R()*220;return line(x,y,x+R()*125,y,.55,'#ae8c61')})}</g>
<g opacity=".40">${skyline}
<g transform="translate(516,39)">
${shape('M-27 270V115H-22V88H-18V68H-13V50H-9V42H9V50H13V68H18V88H22V115H27V270Z',paper)}
${box(-5,26,10,17,pale)}${box(-2,12,4,14)}${line(0,0,0,23,1.4)}
${repeat(11,i=>line(i*4-20,55+Math.abs(5-i)*9,i*4-20,238,1.6))}
${repeat(22,i=>line(-17,80+i*5,17,80+i*5,.5))}
</g></g>
${[[100,94,1],[158,73,.6],[126,57,.75],[559,100,.8],[590,75,.55]].map(([x,y,z])=>`<path transform="translate(${x} ${y}) scale(${z})" d="M-12 -4q8 0 12 6q4-8 14-8Q4-3 0 5Q-4 0-12-4" fill="${ink}" stroke-width=".4"/>`).join('')}
<g transform="matrix(1 .37 0 1 449 125)">
${box(0,5,155,202,pale)}
${box(0,5,155,202,hatch)}
${repeat(19,i=>line(0,16+i*10,155,16+i*10,.45))}
${repeat(6,i=>`<g transform="translate(${i*25+4} 0)">${box(0,68,15,102,shadow)}${box(-2,65,19,5,hatch)}${box(-2,170,19,4)}${box(0,45,15,11,shadow)}${line(7,70,7,170,1.4,paper)}${repeat(6,j=>line(0,82+j*15,15,82+j*15,.7,paper))}</g>`)}
${box(-2,-2,162,6)}${box(0,5,157,9,hatch)}${box(-2,14,161,3)}${box(0,30,157,8,shadow)}
</g>
${shape('M442 322L604 370L604 391H442Z',hatch)}
<g transform="matrix(1 -.088 0 1 111 155)">
${box(13,15,326,196,shadow)}
${repeat(14,i=>line(13,40+i*12,337,40+i*12,.45))}
${repeat(5,i=>`<g transform="translate(${48+i*63} 0)">${box(0,90,32,109,dark)}${box(-2,83,36,7,pale)}${box(2,94,28,104,shadow)}${line(16,95,16,197,1.5,paper)}${repeat(5,j=>line(1,104+j*19,31,104+j*19,.8,paper))}${box(3,57,26,16,dark)}</g>`)}
${repeat(6,i=>`<use href="#pillar" x="${22+i*63}" y="31"/>`)}
${box(-4,24,368,7)}${box(-2,21,364,3,hatch)}
${box(-1,0,362,21)}
${repeat(42,i=>box(2+i*8.55,2,4,5,hatch,.5))}
${repeat(35,i=>shape(`M${i*10+7} 14l3-3 3 3-3 3z`,pale,.5))}
${box(-9,-5,379,5,hatch)}
${shape('M-12-6L175-94L372-6Z',paper,1.65)}
${shape('M3-9L175-88L356-9Z',hatch)}
${shape('M17-11L175-82L343-11Z',paper)}
${shape('M37-15L175-75L320-15Z',hatch)}
${shape('M53-18L175-69L304-18Z',pale)}
${repeat(7,i=>{let x=85+i*31,h=11+(3-Math.abs(3-i))*7;return shape(`M${x-13}-19l7 -${h*.6} 6 -${h*.4} 7 ${h*.6} 8 ${h*.4}Z`,hatch,.8)+`<circle cx="${x}" cy="${-21-h}" r="${i===3?5:3}" fill="${paper}"/>`})}
${shape('M161 -43L175-50L190-43L187-28L175-19L164-28Z',paper)}
${shape('M167-42L175-28L184-43L175-23Z',ink)}
${line(-9,-9,175,-97,1.2)}${line(175,-97,370,-10,1.2)}
</g>
${shape('M286 58L457 92L608 175L454 122Z',hatch)}
${repeat(15,i=>line(305+i*10,63+i*2,463+i*9,122+i*3.3,.6))}
${shape('M283 57L451 87L615 174L604 175L452 94L296 63Z',paper)}
${repeat(12,i=>shape(`M${108-i*4} ${352+i*4.4}L${474+i*5} ${321+i*6.6}v5L${108-i*4} ${357+i*4.4}Z`,i%2?pale:paper,.85))}
${shape('M435 334L484 331L577 398L516 401Z',hatch)}
${shape('M438 329L483 326L580 393L516 396Z',paper)}
${shape('M515 396L580 393V406L515 409Z',pale)}
${tree(608,391,152,-1)}${tree(52,388,130)}
${repeat(70,i=>{let x=R()*660,y=388+R()*25;return line(x,y,x+R()*60,y,.65)})}
${repeat(16,i=>{let x=R()*520,y=411+R()*7;return line(x,y,x+R()*110,y,.45)})}
</g></svg>`
}
