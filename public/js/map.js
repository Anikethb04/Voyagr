   mapboxgl.accessToken = mapToken;

   const map = new mapboxgl.Map({
   container: "map", // container ID
   style: "mapbox://styles/mapbox/streets-v12", // style URL
   zoom: 9, // starting zoom
   center: listing.geometry.coordinates, // starting position [lng, lat]. Note that lat must be set between -90 and 90
   
});

map.addControl(new mapboxgl.NavigationControl());
map.scrollZoom.disable();

map.on('style.load', () => {
   map.setFog({}); // Set the default atmosphere style
});

const marker = new mapboxgl.Marker({ color: "red" })
 .setLngLat(listing.geometry.coordinates)
 .setPopup(
   new mapboxgl.Popup({ offset: 25 }).setHTML(
      `<h4>${listing.title}</h4><p>Exact Location will be provided after booking</p>`))
 .addTo(map);