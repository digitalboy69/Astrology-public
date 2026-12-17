/* Loader luxe: adds a zodiac ring, mandala, stars, phase text and a real progress fill to the first loading screen. Markup, ids and shell.js logic stay as they were. */
(function(){
  var load=document.getElementById('load'),orb=load&&load.querySelector('.orb'),bar=load&&load.querySelector('.bar');if(!orb||!bar)return;
  var G=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'],h='';
  G.forEach(function(g,k){h+='<s style="--a:'+k*30+'deg"><u>'+g+'\uFE0E</u></s>';});
  var ring=document.createElement('div');ring.className='ll-ring';ring.innerHTML=h;orb.appendChild(ring);
  var p='';for(var k=0;k<12;k++)p+='<ellipse cx="100" cy="58" rx="11" ry="34" transform="rotate('+k*30+' 100 100)"/>';
  var q='';for(var j=0;j<8;j++)q+='<ellipse cx="100" cy="40" rx="17" ry="56" transform="rotate('+(j*45+22.5)+' 100 100)"/>';
  var t='';for(var m=0;m<72;m++){var r1=m%6?93:89;t+='<line x1="100" y1="'+(100-r1)+'" x2="100" y2="8" transform="rotate('+m*5+' 100 100)"/>';}
  var svg=document.createElement('div');svg.className='ll-mand';
  svg.innerHTML='<svg viewBox="0 0 200 200" aria-hidden="true"><g class="m1">'+p+'</g><g class="m2">'+q+'</g><g class="m3">'+t+'</g></svg>';orb.insertBefore(svg,orb.firstChild);
  var au=document.createElement('div');au.className='ll-aura';orb.insertBefore(au,orb.firstChild);
  var st='';for(var s=0;s<22;s++)st+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;top:'+(Math.random()*100).toFixed(1)+'%;animation-delay:'+(Math.random()*4).toFixed(2)+'s;--z:'+(.6+Math.random()*1.2).toFixed(2)+'"></i>';
  var sk=document.createElement('div');sk.className='ll-stars';sk.innerHTML=st;load.insertBefore(sk,load.firstChild);
  var fill=document.createElement('div');fill.className='ll-fill';bar.appendChild(fill);
  var ph=document.createElement('small');ph.className='ll-phase';ph.setAttribute('aria-hidden','true');bar.parentNode.insertBefore(ph,bar);
  var P=['Reading the sky','Placing the planets','Measuring the houses','Aligning the nakshatras','Weaving your chart'],i=0,v=0,tm=0,pt=0;
  function set(x){v=x;fill.style.transform='scaleX('+x.toFixed(3)+')';}
  function phase(){ph.classList.remove('in');void ph.offsetWidth;ph.textContent=P[i%P.length];ph.classList.add('in');i++;}
  function run(){clearInterval(tm);clearInterval(pt);i=0;set(.04);phase();tm=setInterval(function(){set(v+(.94-v)*.07);},160);pt=setInterval(phase,1700);}
  function stop(){clearInterval(tm);clearInterval(pt);set(1);ph.textContent='Ready';}
  new MutationObserver(function(){if(load.classList.contains('hide'))stop();else if(!tm||!load.classList.contains('ll-on')){load.classList.add('ll-on');run();}}).observe(load,{attributes:true,attributeFilter:['class']});
  load.classList.add('ll-on');run();
})();
