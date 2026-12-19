// Original low-resolution sprites and scenery, drawn at native pixel size.
(function () {
  function paint(canvas, w, h, draw) {
    canvas.width=w; canvas.height=h;
    const c=canvas.getContext('2d');
    const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
    const rect=(x,y,w,h,s,color)=>{
      for(let i=0;i<s;i++) box(x+i,y+s-i,w-2*i,h-2*(s-i),color);
      box(x+s,y,w-2*s,h,color);
    };
    const line=(x,y,a,b,color)=>{
      const n=Math.max(Math.abs(a-x),Math.abs(b-y),1);
      for(let i=0;i<=n;i++) box(x+(a-x)*i/n,y+(b-y)*i/n,1,1,color);
    };
    const sprite=(x,y,rows,pal)=>rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(pal[v])box(x+i,y+j,1,1,pal[v])}));
    draw({c,box,rect,line,sprite});
  }
  const ink='#0c1027',shade='#3d4789',blue='#7285ce',light='#bbddff',white='#f5ffff',teal='#40ffdf',pink='#ff83ac';
  function robot({c,box,rect,line},x,y,blink=false){
    c.save(); c.translate(x,y);
    // Headset and two radio aerials
    for (const d of [-1,1]){
      box(d*17-2,-27,5,14,ink); box(d*17,-26,2,11,blue);
      rect(d*17-3,-30,7,7,2,ink); rect(d*17-2,-29,5,5,1,d<0?pink:teal);
      box(d*17-1,-29,2,2,white);
    }
    rect(-25,-20,51,37,7,ink);rect(-23,-18,47,33,6,shade);
    rect(-23,-18,46,29,6,blue); rect(-23,-18,44,25,6,light);
    rect(-21,-18,40,18,5,white); box(-17,-18,34,2,'#fff0ff');
    rect(-20,-12,41,26,5,ink);rect(-19,-12,39,24,5,'#38437b');
    rect(-19,-10,39,23,4,'#0e1633');rect(-17,-9,35,20,4,'#102442');
    box(-14,-9,18,1,'#274161'); box(-16,-8,4,1,'#28506c');
    for(const d of [-1,1]){
      rect(d*24-4,-7,9,18,2,ink); rect(d*24-3,-5,7,14,2,blue);
      box(d*24-2,-4,4,12,shade);box(d*24-1,-3,2,9,teal);
      const xx=d*9;
      if(blink) box(xx-2,2,5,1,teal);
      else{
        rect(xx-3,-5,7,11,3,'#16566b');rect(xx-2,-4,5,9,2,teal);
        box(xx-1,-3,3,6,'#affffb');box(xx-1,-3,2,3,white)
      }
      box(d*13-2,5,4,2,pink);box(d*13-1,5,2,1,'#ffbdd9');
    }
    box(-3,4,1,2,teal);box(3,4,1,2,teal);box(-2,6,5,1,teal);
    box(-3,-16,7,2,blue);box(-2,-16,4,1,shade);
    c.restore();
  }
  function background(canvas,blink){
    paint(canvas,400,108,g=>{
      const {c,box,rect,line}=g;
      let seed=338;const random=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
      const sky=c.createLinearGradient(0,0,0,79);
      ['#25215a','#493092','#9859ca','#fc84b7','#ffb480'].forEach((v,i)=>sky.addColorStop(i/4,v));
      box(0,0,400,108,sky);
      for(let i=0;i<120;i++)box(random(400),random(44),1+random(2),1,['#f7c3ff','#8784e0','#ecbafa'][random(3)]);
      for(let [x,y] of [[268,12],[333,22],[377,8],[229,29],[194,11],[254,23]]){
        box(x-2,y,5,1,'#ffd6ff');box(x,y-2,1,5,white);
      }
      for(let [x,y,len] of [[200,25,54],[217,32,49],[305,29,34],[345,18,55],[349,24,43],[230,44,72],[164,17,68],[320,39,70]]){
        for(let k=0;k<len;k+=3) {
          let a=random(6),dy=Math.floor(k/6);
          box(x+k,y-dy,8+a,1,dy%2?'#a360c5':'#995ccb');
          if(a<3)box(x+k+2,y-dy+1,8,1,'#ed84ce');
        }
      }
      // Sunset, with horizontal pixel bands
      for(let i=-17;i<=17;i++){
        let len=Math.round(Math.sqrt(17*17-i*i));
        if(i>2&&i%4===0)continue;
        box(273-len,48+i,len*2,1,i<0?'#ffdfae':'#ffae93');
      }
      function skyline(bottom,lo,hi,base,edge,lights){
        for(let x=0;x<410;){
          let w=6+random(14),h=lo+random(hi-lo),y=bottom-h;
          box(x,y,w,h,base);box(x,y+1,2,h-1,edge);
          if(random(2))box(x+2,y-2,w-5,2,base);
          if(!random(3)){
            box(x+3,y-8,1,9,base);box(x+3,y-8,1,1,pink)
          }
          for(let a=x+3;a<x+w-1;a+=3)
            for(let b=y+3;b<bottom;b+=4)if(random(3)===0)box(a,b,2,2,lights[random(lights.length)]);
          x+=w+random(4);
        }
      }
      skyline(78,12,34,'#8052aa','#ba72c9',['#fd9ac5','#fcb9c0']);
      skyline(85,13,42,'#453d8c','#8653b7',['#9873de','#fe80c5','#b19ce9']);
      skyline(92,13,33,'#222556','#4c4186',['#6357a7','#6199db','#ef7fb2']);
      // Two lit towers
      for(let [x,y] of [[231,25],[367,29],[184,38],[387,17]]){
        box(x+4,y-11,1,14,'#252251');box(x+4,y-11,1,2,'#ffacc8');
        box(x+2,y-3,7,4,'#353171');box(x,y,13,70,'#26265e');box(x+10,y+3,6,68,'#171c47');
        for(let j=0;j<13;j++){
          box(x+2,y+2+j*4,6,2,['#6055b2','#5ca5e6','#ff85bb','#4c4389'][random(4)]);
          box(x+12,y+5+j*4,2,2,'#553d8a')
        }
        box(x,y,1,70,'#ac67c9');box(x+2,y+1,6,1,'#ffbccc');
      }
      box(0,80,400,4,ink);box(0,80,400,1,'#625390');
      for(let i=6;i<400;i+=32)box(i,84,2,12,ink);
      box(0,92,400,16,'#161832');box(0,92,400,2,'#9777d3');box(0,94,400,2,'#4d488b');
      for(let i=0;i<50;i++)box(185+random(215),96+random(12),random(27),1,['#263065','#433677','#201e4e'][random(3)]);
      // Console and assistant
      let x=308;
      rect(x-17,71,35,27,5,ink);rect(x-15,73,31,22,4,blue);rect(x-13,75,25,16,4,light);
      box(x-8,76,16,5,shade);box(x-6,77,12,2,'#2f386b');
      rect(x-5,84,10,7,2,shade);box(x-3,86,6,2,teal);
      for(let d of [-1,1]){
        rect(x+d*18-6,77,12,18,4,ink);rect(x+d*18-4,79,8,14,3,light);
        box(x+d*18-2,82,5,8,blue);
      }
      robot(g,x,58,blink);
      rect(279,92,57,10,2,ink);rect(280,92,54,7,1,shade);
      for(let i=282;i<331;i+=4)for(let j=93;j<99;j+=3)box(i,j,3,2,random(4)?blue:teal);
      for(let d of [-1,1]){
        let xx=x+d*17;rect(xx-7,87,15,10,3,ink);rect(xx-5,88,11,7,2,light);
        box(xx-3,89,7,2,white);for(let i=-3;i<=3;i+=3)box(xx+i,93,1,2,shade);
      }
      // Monitor
      rect(358,55,46,34,2,ink);box(360,57,40,28,'#3e4485');box(361,58,39,25,'#0b1931');
      box(377,89,5,6,ink);box(370,94,20,2,ink);box(363,60,35,1,'#21818d');
      for(let i=0;i<6;i++){let a=3+random(12);box(364+random(4),64+i*3,a,1,i%2?teal:'#7296e1');box(370+a,64+i*3,3+random(12),1,i%2?'#3790be':pink)}
      box(379,86,2,1,teal);
      // Desk mug
      rect(246,84,10,10,2,ink);rect(248,86,6,6,2,'#504477');rect(251,81,17,17,2,ink);box(253,83,13,12,blue);box(254,83,10,12,light);
      box(254,83,11,2,'#41336b');box(257,88,5,2,'#366294');box(259,86,1,6,'#366294');
      for(let i=0;i<10;i++)box(258+Math.round(1.5*Math.sin(i*.7)),78-i,2,1,'#d6c1ff');
      // Succulent
      for(let i=0;i<9;i++){let a=random(19)-9,b=3+random(11);line(347,89,347+a,89-b,'#26b9a1');line(348,89,348+a,89-b,teal)}
      rect(340,88,15,10,2,ink);box(341,89,13,2,'#ff97ac');box(343,91,9,5,'#c06599');
      const dim=c.createLinearGradient(0,0,275,0);
      dim.addColorStop(0,'#10152c');dim.addColorStop(.4,'#11172df7');dim.addColorStop(.64,'#161933d9');dim.addColorStop(.87,'#19183364');dim.addColorStop(1,'#17142b00');
      box(0,0,400,108,dim);
    });
  }
  const tiles=[
    ['#30e8bc','#b3ffec',['  aaaaaaaaaaaa  ',' abbbbbbbbbbbba ',' abaaaaaaaaaaba ',' abaaaaaaaaaaba ',' abaaaaaaaaaaba ',' abaa00a00a00ba ',' abaa00a00a00ba ',' abaaaaaaaaaaba ',' abaaaaaaaaaaba ',' abaaaaaaaaaaba ',' abbbbbbbbbbbba ','  aabbaaaaaaaa  ','    ba          ','   ba           ']],
    ['#b184ff','#edd0ff',[' aa          aa ',' abbaa    aabba ',' abbbbaaaabbbba ',' abbbbbbbbbbbba ',' abaabbbbbaabba ',' ab000bbb000bba ',' abb000a000bbba ',' abbbbbbbbbbbba ','  abbbaaaabbba  ','  abb0bbbb0bba  ','   abb0000bba   ','    abbbbbba    ','     aaaaaa     ']],
    ['#619bfc','#a6dfff',['         bb     ','        bba     ','   bb   ba  bb  ','  bba   ba  abb ',' bba   bb    abb','bb    bba     ab','ab    ba     bba',' abb  ba    bba ','  abbbb    bba  ','    bba         ','    ba          ']],
    ['#f0ae31','#ffe59a',[' aaaaaaaaaa     ','abbbbbbbbbba    ','abaabaababb a   ','abbbbbbbbbba    ','abbbbbbbbbba aa ',' aabaaaaaaa abba','  ba        abba','  a  abbbbbbbbba','     abbbbbbbbba','     aaaaaaabba ','            ab  ','             a  ']],
    ['#fc8853','#ffcc95',['   aaaaaaaa     ','   abbbbbbaa    ','   abbbbbaba a  ','   abbbbbbaaaa  ','   abbbbbbbbba  ','   abaaaaaabba  ','   abbbbbbbbba  ','   abaaaaaabba  ','   abbbbbbbbba  ','   abaaabbbbba  ','   abbbbbbbbba  ','   aaaaaaaaaaa  ']],
    ['#fa729d','#ffbfd5',['          aaa   ','         aba    ','        aba   aa','        aba  aba','        abbaaaba','       abbbbbba ','      abbaaaaa  ','     abba       ','    abba        ','   abba         ','  abba          ',' abba           ',' aaa            ']]
  ];
  function tile(canvas,n){
    paint(canvas,16,16,({sprite})=>{let [a,b,p]=tiles[n];sprite(0,Math.floor((16-p.length)/2),p,{a,b,0:ink})})
  }
  function avatar(canvas){paint(canvas,64,54,g=>robot(g,31,33))}
  function shield(canvas){
    paint(canvas,36,36,({box,line})=>{
      for(let [d,k] of [[0,'#106e68'],[1,'#5affdb'],[3,'#10323f'],[5,'#1dcaa2'],[6,'#117d75']]){
        for(let x=d+3;x<33-d;x++){
          let dx=Math.abs(x-17.5),top=Math.floor(1+Math.min(dx*.44,5))+d;
          let h=34-Math.floor(dx*.57+Math.max(0,dx-10)*1.7)-d-top;
          if(h>0)box(x,top,1,h,d===6&&x<18?'#12a387':k);
        }
      }
      for(let i=0;i<3;i++){
        line(11,16+i,16,21+i,'#bfffee');line(16,21+i,24,13+i,'#bfffee')
      }
    })
  }
  window.pix={background,tile,avatar,shield};
})();
