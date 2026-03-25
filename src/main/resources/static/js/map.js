var map = L.map('map').setView([12.9716,77.5946],13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
 attribution:'© OpenStreetMap contributors'
}).addTo(map);


async function searchLocation(){

let place = document.getElementById("search").value;

let res = await fetch(
`https://nominatim.openstreetmap.org/search?q=${place}&format=json`
);

let data = await res.json();

let lat = data[0].lat;
let lon = data[0].lon;

map.setView([lat,lon],14);

// find nearby PGs
getPGs(lat,lon);

}



async function getPGs(lat,lon){

let query = `
[out:json];
(
  node["tourism"="hostel"](around:6000,${lat},${lon});
  node["tourism"="guest_house"](around:6000,${lat},${lon});
  node["tourism"="hotel"](around:6000,${lat},${lon});
  node["tourism"="gents_pg"](around:6000,${lat},${lon});
  node["tourism"="ladies_pg"](around:6000,${lat},${lon});
  node["tourism"="boys_hostel"](around:6000,${lat},${lon});
  node["tourism"="girls_hostel"](around:6000,${lat},${lon});
);
out;
`;

let url =
"https://overpass-api.de/api/interpreter?data="
+ encodeURIComponent(query);

let res = await fetch(url);
let data = await res.json();

let pgList = [];

// collect PGs
data.elements.forEach(pg=>{

let distance = map.distance(
[lat,lon],
[pg.lat,pg.lon]
)/1000;

pgList.push({
name: pg.tags.name || "PG / Hostel",
lat: pg.lat,
lon: pg.lon,
distance: distance
});

});


// sort by nearest PG
pgList.sort((a,b)=>a.distance-b.distance);


// recommended PG
let recommended = pgList[0];

document.getElementById("recommendation").innerHTML =
"⭐ Recommended PG: " +
recommended.name +
" (" +
recommended.distance.toFixed(2) +
" km)";
// show markers
pgList.forEach(pg=>{

L.marker([pg.lat,pg.lon])
.addTo(map)
.bindPopup(
pg.name +
"<br>Distance: " +
pg.distance.toFixed(2) +
" km"
);

});

}