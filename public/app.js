// name, region, photo (Wikipedia article), places, food, festival, dress, official site
const STATES = [
 ['Rajasthan','West','Hawa Mahal','Jaipur, Udaipur, Jaisalmer','Dal baati churma','Desert Festival','Bandhani, safa','https://www.tourism.rajasthan.gov.in/'],
 ['Kerala','South','Kerala backwaters','Alleppey backwaters, Munnar','Appam with stew','Onam, Kathakali dance','Kasavu saree','https://www.keralatourism.org/'],
 ['Maharashtra','West','Gateway of India','Mumbai, Pune, Ajanta and Ellora','Vada pav, puran poli','Ganesh Chaturthi','Nauvari saree','https://maharashtratourism.gov.in/'],
 ['Karnataka','South','Mysore Palace','Mysuru, Hampi, Coorg','Bisi bele bath','Mysuru Dasara, Yakshagana','Mysore silk','https://karnatakatourism.org/'],
 ['Tamil Nadu','South','Meenakshi Temple','Madurai, Mahabalipuram, Ooty','Dosa, Chettinad curry','Pongal, Bharatanatyam','Kanjeevaram saree','https://www.tamilnadutourism.tn.gov.in/'],
 ['Uttar Pradesh','North','Taj Mahal','Agra, Varanasi, Lucknow','Kebabs, petha','Dev Deepawali, Kathak','Chikankari','https://www.uptourism.gov.in/'],
 ['Goa','West','Palolem Beach','Beaches, Old Goa churches','Fish curry rice, bebinca','Carnival','Kunbi saree','https://goa-tourism.com/'],
 ['Gujarat','West','Rann of Kutch','Kutch, Gir, Statue of Unity','Dhokla, thepla','Navratri garba','Patola, chaniya choli','https://www.gujarattourism.com/'],
 ['Punjab','North','Golden Temple','Amritsar, Wagah border','Makki roti, sarson saag','Baisakhi, bhangra','Phulkari','https://punjabtourism.punjab.gov.in/'],
 ['West Bengal','East','Victoria Memorial, Kolkata','Kolkata, Darjeeling, Sundarbans','Macher jhol, rosogolla','Durga Puja','Tant saree','https://wbtourism.gov.in/'],
 ['Himachal Pradesh','North','Manali, Himachal Pradesh','Shimla, Manali, Spiti','Dham, siddu','Kullu Dussehra','Kullu shawl and cap','https://himachaltourism.gov.in/'],
 ['Jammu & Kashmir','North','Dal Lake','Srinagar, Gulmarg, Pahalgam','Rogan josh, kahwa','Tulip festival','Pheran','https://www.jktourism.jk.gov.in/'],
 ['Sikkim','Northeast','Rumtek Monastery','Gangtok, Rumtek, Tsomgo Lake','Momos, thukpa','Losar','Bakhu','https://sikkimtourism.gov.in/'],
 ['Assam','Northeast','Kaziranga National Park','Kaziranga, Majuli, Guwahati','Masor tenga','Bihu','Mekhela chador','https://tourism.assam.gov.in/'],
 ['Odisha','East','Konark Sun Temple','Puri, Konark, Chilika','Dalma, chhena poda','Rath Yatra, Odissi dance','Sambalpuri saree','https://odishatourism.gov.in/'],
 ['Telangana','South','Charminar','Hyderabad, Warangal','Hyderabadi biryani','Bathukamma','Pochampally ikat','https://tourism.telangana.gov.in/']
];
const $ = id => document.getElementById(id);
const wiki = t => fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(t)).then(r => r.json());
let region = 'All';

const LINKS = {
  'Kerala':'https://backpackclan.com/destinations/kerala',
  'Rajasthan':'https://www.idiva.com/hindi/lifestyle/best-places-to-visit-in-rajasthan-in-hindi/18007738',
  'Maharashtra':'https://www.trawell.in/maharashtra/pune/shaniwar-wada-fort',
  'Karnataka':'https://karnatakatourism.org/en/experiences/heritage-history/',
  'Tamil Nadu':'https://www.incredibleindia.gov.in/en/tamil-nadu',
  'Uttar Pradesh':'https://www.ibef.org/states/uttar-pradesh',
  'Goa':'https://www.travelandleisure.com/goa-india-guide-12161600',
  'Gujarat':'https://www.incredibleindia.gov.in/en/gujarat',
  'Punjab':'https://www.istockphoto.com/photos/punjab-india',
  'West Bengal':'https://m.economictimes.com/wealth/spend/west-bengal-trip-where-to-visit-how-to-reach-what-to-eat-how-much-it-will-cost-heres-a-handy-travel-guide-for-you/articleshow/116932666.cms',
  'Himachal Pradesh':'https://www.instagram.com/p/C7yAF_gNtxD/',
  'Jammu & Kashmir':'https://www.india-tours.com/tours-of-india-by-states/jammu-kashmir-travel/',
  'Sikkim':'https://www.holidify.com/state/sikkim/top-destinations-places-to-visit.html',
  'Assam':'https://www.emperortraveline.com/7-best-tourist-places-in-assam/',
  'Odisha':'https://www.alternativetoursindia.com/odisha-tourism-guide-explore-temples-beaches-and-timeless-culture/',
  'Telangana':'https://www.incredibleindia.gov.in/en/telangana/hyderabad'
};
function showClear(img, d) {
  if (!d.thumbnail) return img.remove();
  const small = d.thumbnail.source, full = d.originalimage;
  img.onerror = () => { img.onerror = () => img.remove(); img.src = small; };
  img.src = full && full.width <= 960 ? full.source : small.replace(/\/\d+px-/, '/960px-');
}
const cards = STATES.map(([name, reg, photo, places, food, fest, dress, site]) => {
  const card = document.createElement('article');
  card.innerHTML = `<a class="photo" href="${LINKS[name]}" target="_blank" rel="noopener" aria-label="Read about ${name}"><img alt="${photo}" loading="lazy"></a>
    <h3>${name}</h3><p>${places}</p><button>View details</button>`;
  card.dataset.region = reg;
  card.dataset.text = [name, reg, photo, places, food, fest, dress].join(' ').toLowerCase();
  const img = card.querySelector('img');
  img.onerror = () => img.remove();
  wiki(photo).then(d => showClear(img, d)).catch(() => img.remove());

  card.querySelector('button').onclick = () => {
    const d = $('detail');
    d.innerHTML = `<h3>${name}</h3><dl><dt>Places</dt><dd>${places}</dd><dt>Food</dt><dd>${food}</dd>
      <dt>Festivals and arts</dt><dd>${fest}</dd><dt>Dress</dt><dd>${dress}</dd></dl>
      <p><a href="${LINKS[name]}" target="_blank" rel="noopener">Read the travel guide</a>
      <a href="${site}" target="_blank" rel="noopener">Official tourism site</a>
      <a href="https://en.wikipedia.org/wiki/${encodeURIComponent(photo)}" target="_blank" rel="noopener">Photo and story on Wikipedia</a></p>
      <button id="ask">Plan a trip with the guide</button> <button id="close">Close</button>`;
    d.showModal();
    $('close').onclick = () => d.close();
    $('ask').onclick = () => { d.close(); askGuide(`Suggest a 4-day trip in ${name}.`); };
  };
  $('cards').append(card);
  return card;
});

function filter() {
  const q = $('search').value.trim().toLowerCase();
  cards.forEach(c => c.hidden = !(c.dataset.text.includes(q) && (region === 'All' || c.dataset.region === region)));
  $('empty').hidden = cards.some(c => !c.hidden);
}
['All', 'North', 'South', 'East', 'West', 'Northeast'].forEach(r => {
  const b = document.createElement('button');
  b.textContent = r;
  b.setAttribute('aria-pressed', r === region);
  b.onclick = () => {
    region = r;
    [...$('filters').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    filter();
  };
  $('filters').append(b);
});
$('search').oninput = filter;
$('search').onkeydown = e => { if (e.key === 'Enter') $('states').scrollIntoView(); };