(function(){
// Hash routes: key -> [view id, section id to scroll to (or 0), nav key].
// 'ucla-N' and 'barn-N' are resolved by prefix to the sections u-N and b-N.
var R={
 '':['home',0,''],
 stories:['stories',0,'stories'],
 backstory:['backstory',0,'stories'],
 'ron-steele':['steele',0,'stories'],
 'lakers-column':['column',0,'stories'],
 'ucla-lore':['ucla',0,'stories'],
 'barn-incident':['barn',0,'stories'],
 'draft-night':['draft',0,'stories'],
 timeline:['timeline',0,'stories'],
 principles:['principles',0,'stories'],
 'each-of-us':['eachofus',0,'stories'],
 season:['season',0,'season'],
 lakers:['season','lakers','season'],
 celtics:['season','celtics','season'],
 magic:['season','magic','season'],
 sixers:['season','sixers','season'],
 photos:['photos',0,'photos'],
 arcade:['arcade',0,'arcade'],
 // legacy aliases kept for old links
 'season-recaps':['season',0,'season'],
 'game-recap':['season','lakers','season']
};
// Views are discovered from the page, so a new <div class="recap" id="..."> cannot be left visible by mistake.
var views=['home'].concat([].map.call(document.querySelectorAll('div.recap[id]'),function(e){return e.id})),
 links=document.querySelectorAll('#nav a');
Array.prototype.forEach.call(document.querySelectorAll('img[data-from]'),function(i){var s=document.getElementById(i.getAttribute('data-from'));if(s){i.src=s.src;i.alt=s.alt}});
function resolve(k){var r=R[k];
 if(!r&&k.indexOf('ucla-')==0)r=['ucla','u-'+k.slice(5),'stories'];
 if(!r&&k.indexOf('barn-')==0)r=['barn','b-'+k.slice(5),'stories'];
 return r||R['']}
function route(){var r=resolve(location.hash.slice(1));
 views.forEach(function(id){document.getElementById(id).hidden=id!=r[0]});
 Array.prototype.forEach.call(links,function(a){if(a.className=='logo')return;a.classList.toggle('on',a.getAttribute('data-n')==r[2])});
 var e=r[1]&&document.getElementById(r[1]);
 if(e)e.scrollIntoView();else window.scrollTo(0,0)}
// Self-check: warn about any route whose view or section does not exist.
Object.keys(R).forEach(function(k){var r=R[k];if(views.indexOf(r[0])<0||(r[1]&&!document.getElementById(r[1])))console.warn('router: dead route #'+k)});
window.addEventListener('hashchange',route);route()})();
